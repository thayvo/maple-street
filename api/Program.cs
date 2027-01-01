using MySqlConnector;
using System.Text.Json;
using System.Security.Cryptography;

var builder = WebApplication.CreateBuilder(args);
// Allow 5,000 headwords even when each UTF-16 code unit is JSON-escaped.
builder.WebHost.ConfigureKestrel(options => options.Limits.MaxRequestBodySize = 2 * 1024 * 1024);
var connection = builder.Configuration.GetConnectionString("Maple")
    ?? throw new InvalidOperationException("Set ConnectionStrings__Maple");
var app = builder.Build();
await using (var db = new MySqlConnection(connection)) {
    await db.OpenAsync();
    await new MySqlCommand("""
        CREATE TABLE IF NOT EXISTS saves (
          player CHAR(64) PRIMARY KEY, state JSON NOT NULL,
          updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )
        """, db).ExecuteNonQueryAsync();
}
app.UseDefaultFiles();
app.UseStaticFiles();
app.MapGet("/api/save", async (HttpContext ctx) => {
    ctx.Response.Headers.CacheControl = "no-store";
    var key = Player(ctx);
    await using var db = new MySqlConnection(connection);
    await db.OpenAsync();
    await using var cmd = new MySqlCommand("SELECT state FROM saves WHERE player=@p",db);
    cmd.Parameters.AddWithValue("@p",key);
    return Results.Text((await cmd.ExecuteScalarAsync())?.ToString() ?? "null","application/json");
});
app.MapPut("/api/save", async (HttpContext ctx, Save data) => {
    const int maxWords = 5_000;
    const int maxWordLength = 45;

    // A sync can combine an entire local notebook with an entire server notebook.
    if (data.Stage is < 0 or > 6 || data.Words is null || data.Words.Length > maxWords * 2)
        return Results.BadRequest();

    var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
    var words = new List<string>();
    foreach (var entry in data.Words)
    {
        var word = entry?.Trim();
        if (string.IsNullOrEmpty(word) || word.Length > maxWordLength || word.Any(char.IsControl))
            return Results.BadRequest();
        if (seen.Add(word))
            words.Add(word);
        if (words.Count > maxWords)
            return Results.BadRequest();
    }

    // Preserve the order and spelling of each first occurrence for older clients.
    data = data with { Words = words.ToArray() };
    var key=Player(ctx);
    await using var db = new MySqlConnection(connection);
    await db.OpenAsync();
    await using var cmd = new MySqlCommand("""
        INSERT INTO saves (player,state) VALUES (@p,@s)
        ON DUPLICATE KEY UPDATE state=@s
        """,db);
    cmd.Parameters.AddWithValue("@p",key);
    cmd.Parameters.AddWithValue("@s",JsonSerializer.Serialize(data,JsonSerializerOptions.Web));
    await cmd.ExecuteNonQueryAsync();
    return Results.NoContent();
});
app.Run();
static string Player(HttpContext c) {
    if (!c.Request.Cookies.TryGetValue("maple",out var token) || token.Length!=64) {
        token=Convert.ToHexString(RandomNumberGenerator.GetBytes(32));
        c.Response.Cookies.Append("maple", token, new CookieOptions{
            HttpOnly=true, Secure=c.Request.IsHttps, SameSite=SameSiteMode.Strict, MaxAge=TimeSpan.FromDays(90)
        });
    }
    return Convert.ToHexString(SHA256.HashData(System.Text.Encoding.UTF8.GetBytes(token)));
}
record Save(int Stage,string[] Words);
