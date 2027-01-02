using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.RateLimiting;
using MySqlConnector;

var builder = WebApplication.CreateBuilder(args);
// Enough for one escaped 10,000-word notebook and 2,000 mission keys.
builder.WebHost.ConfigureKestrel(options => options.Limits.MaxRequestBodySize = 3 * 1024 * 1024);
var connection = builder.Configuration.GetConnectionString("Maple")
    ?? throw new InvalidOperationException("Set ConnectionStrings__Maple");
builder.Services.AddSingleton(_ => new MySqlDataSource(connection));
builder.Services.AddSingleton<IPasswordHasher<string>, PasswordHasher<string>>();
builder.Services.Configure<PasswordHasherOptions>(options => options.IterationCount = 220_000);
builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
    .AddCookie(options =>
    {
        options.Cookie.Name = "maple.account";
        options.Cookie.HttpOnly = true;
        options.Cookie.SameSite = SameSiteMode.Strict;
        options.Cookie.SecurePolicy = CookieSecurePolicy.SameAsRequest;
        options.SlidingExpiration = false;
        options.ExpireTimeSpan = TimeSpan.FromDays(14);
        options.Events.OnValidatePrincipal = Accounts.ValidateSession;
    });
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.AddPolicy("events", context => RateLimitPartition.GetFixedWindowLimiter(
        context.User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value ?? context.Connection.RemoteIpAddress?.ToString() ?? "guest",
        _ => new FixedWindowRateLimiterOptions { PermitLimit = 300, Window = TimeSpan.FromMinutes(1) }));
    options.AddPolicy("credentials", context => RateLimitPartition.GetFixedWindowLimiter(
        context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
        _ => new FixedWindowRateLimiterOptions { PermitLimit = 24, Window = TimeSpan.FromMinutes(1) }));
});

var app = builder.Build();
var store = app.Services.GetRequiredService<MySqlDataSource>();
await using (var db = await store.OpenConnectionAsync())
{
    await using var setup = new MySqlCommand("""
        CREATE TABLE IF NOT EXISTS saves (
          player CHAR(64) PRIMARY KEY, state JSON NOT NULL,
          updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )
        """, db);
    await setup.ExecuteNonQueryAsync();
    await Accounts.Initialize(db);
    await Store.Migrate(db);
}
app.UseDefaultFiles();
app.UseStaticFiles();
app.UseRouting();
app.UseAuthentication();
app.UseRateLimiter();
app.Use(async (ctx, next) =>
{
    if (ctx.Request.Path.StartsWithSegments("/api"))
    {
        ctx.Response.Headers.CacheControl = "no-store";
        if (ctx.Request.Path.StartsWithSegments("/api/v1") && ctx.Features.Get<Microsoft.AspNetCore.Http.Features.IHttpMaxRequestBodySizeFeature>() is { IsReadOnly: false } size)
            size.MaxRequestBodySize = 256 * 1024;
        if (HttpMethods.IsPost(ctx.Request.Method) || HttpMethods.IsPut(ctx.Request.Method))
        {
            if (!ctx.Request.HasJsonContentType())
            {
                ctx.Response.StatusCode = StatusCodes.Status415UnsupportedMediaType;
                return;
            }
            var headers = ctx.Request.Headers;
            var origin = $"{ctx.Request.Scheme}://{ctx.Request.Host}";
            if ((headers.TryGetValue("Sec-Fetch-Site", out var site) && site != "same-origin") ||
                (headers.TryGetValue("Origin", out var source) &&
                 !string.Equals(source, origin, StringComparison.OrdinalIgnoreCase)))
            {
                ctx.Response.StatusCode = StatusCodes.Status403Forbidden;
                return;
            }
        }
    }
    await next();
});
Accounts.MapEndpoints(app);
Progress.Map(app, store);
Audio.Map(app);

app.MapGet("/api/save", async (HttpContext ctx) =>
{
    if (WrongProfile(ctx)) return Results.Conflict();
    await using var cmd = store.CreateCommand("SELECT state FROM saves WHERE player=@p");
    cmd.Parameters.Add(new MySqlParameter("@p", Player(ctx)));
    return Results.Text((await cmd.ExecuteScalarAsync())?.ToString() ?? "null", "application/json");
});

app.MapPut("/api/save", async (HttpContext ctx, Save data) =>
{
    if (WrongProfile(ctx)) return Results.Conflict();
    var words = Normalize(data.Words, 10_000, 45);
    var completed = Normalize(data.Completed ?? [], 2_000, 100);
    if (data.Stage is < 0 or > 6 || words is null || completed is null)
        return Results.BadRequest();

    // A pre-missions client can still update its notebook without losing mission keys.
    await using var cmd = store.CreateCommand("""
        INSERT INTO saves (player,state) VALUES (@p,@s)
        ON DUPLICATE KEY UPDATE state=IF(@preserve,
           JSON_SET(@s,'$.completed',COALESCE(JSON_EXTRACT(state,'$.completed'),JSON_ARRAY())),@s)
        """);
    cmd.Parameters.Add(new MySqlParameter("@p", Player(ctx)));
    cmd.Parameters.Add(new MySqlParameter("@preserve", data.Completed is null));
    cmd.Parameters.Add(new MySqlParameter("@s", JsonSerializer.Serialize(
        new Save(data.Stage, words, completed), JsonSerializerOptions.Web)));
    await cmd.ExecuteNonQueryAsync();
    return Results.NoContent();
});
app.Run();

static string[]? Normalize(string[]? entries, int maxCount, int maxLength)
{
    // A sync can combine two entire notebooks. Keep the first spelling and order.
    if (entries is null || entries.Length > maxCount * 2) return null;
    var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
    var result = new List<string>();
    foreach (var entry in entries)
    {
        var value = entry?.Trim();
        if (string.IsNullOrEmpty(value) || value.Length > maxLength || value.Any(char.IsControl))
            return null;
        if (seen.Add(value)) result.Add(value);
        if (result.Count > maxCount) return null;
    }
    return result.ToArray();
}

static bool WrongProfile(HttpContext ctx) =>
    ctx.Request.Headers.TryGetValue("X-Maple-User", out var expected) &&
    !string.Equals(expected, ctx.User.Identity?.Name ?? "", StringComparison.OrdinalIgnoreCase);

static string Player(HttpContext ctx)
{
    if (ctx.User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier) is { } account)
        return account.Value;

    // Keep the original guest key and never transfer a guest notebook to an account.
    if (!ctx.Request.Cookies.TryGetValue("maple", out var token) || token.Length != 64)
    {
        token = Convert.ToHexString(RandomNumberGenerator.GetBytes(32));
        ctx.Response.Cookies.Append("maple", token, new CookieOptions
        {
            HttpOnly = true,
            Secure = ctx.Request.IsHttps,
            SameSite = SameSiteMode.Strict,
            MaxAge = TimeSpan.FromDays(90)
        });
    }
    return Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(token)));
}

record Save(int Stage, string[] Words, string[]? Completed = null);
