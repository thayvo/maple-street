using System.Security.Claims;
using System.Security.Cryptography;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Identity;
using MySqlConnector;

static class Accounts
{
    private const string Scheme = CookieAuthenticationDefaults.AuthenticationScheme;
    private const string Session = "session_id";
    private static string NewId() => Convert.ToHexString(RandomNumberGenerator.GetBytes(32));

    internal static async Task Initialize(MySqlConnection connection)
    {
        await using var setup = new MySqlCommand("""
            CREATE TABLE IF NOT EXISTS accounts (
              player CHAR(64) PRIMARY KEY,
              username VARCHAR(24) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL UNIQUE,
              password_hash VARCHAR(512) CHARACTER SET ascii COLLATE ascii_bin NOT NULL
            );
            CREATE TABLE IF NOT EXISTS account_sessions (
              id CHAR(64) PRIMARY KEY,
              player CHAR(64) NOT NULL,
              expires_at DATETIME NOT NULL,
              INDEX (expires_at),
              FOREIGN KEY (player) REFERENCES accounts(player) ON DELETE CASCADE
            );
            DELETE FROM account_sessions WHERE expires_at <= UTC_TIMESTAMP()
            """, connection);
        await setup.ExecuteNonQueryAsync();
    }

    internal static void MapEndpoints(WebApplication app)
    {
        var auth = app.MapGroup("/api/v1/auth");
        auth.MapPost("/register", Register).RequireRateLimiting("credentials");
        auth.MapPost("/login", Login).RequireRateLimiting("credentials");
        auth.MapPost("/password", ChangePassword).RequireRateLimiting("credentials");
        auth.MapPost("/logout", Logout);
        auth.MapGet("/me", (HttpContext h) => Results.Ok(new { username = h.User.Identity?.Name }));
        app.MapGet("/api/me", (HttpContext ctx) => Results.Ok(new { username = ctx.User.Identity?.Name }));
        app.MapPost("/api/register", Register).RequireRateLimiting("credentials");
        app.MapPost("/api/login", Login).RequireRateLimiting("credentials");
        app.MapPost("/api/password", ChangePassword).RequireRateLimiting("credentials");
        app.MapPost("/api/logout", Logout);
        app.MapGet("/api/leaderboard", Leaderboard);
    }

    private static bool ValidPassword(string? password) =>
        password is { Length: >= 10 and <= 128 } && !string.IsNullOrWhiteSpace(password);

    private static bool Valid(Credentials data) =>
        data.Username is { Length: >= 3 and <= 24 } &&
        data.Username.All(c => char.IsAsciiLetterOrDigit(c) || c == '_') && ValidPassword(data.Password);

    private static async Task<IResult> Register(HttpContext ctx, Credentials data,
        MySqlDataSource db, IPasswordHasher<string> hasher)
    {
        if (!Valid(data)) return Results.BadRequest();
        var player = NewId();
        var hash = hasher.HashPassword(player, data.Password);
        await using var cmd = db.CreateCommand(
            "INSERT INTO accounts(player,username,password_hash) VALUES (@p,@name,@hash)");
        cmd.Parameters.Add(new MySqlParameter("@p", player));
        cmd.Parameters.Add(new MySqlParameter("@name", data.Username));
        cmd.Parameters.Add(new MySqlParameter("@hash", hash));
        try { await cmd.ExecuteNonQueryAsync(); }
        catch (MySqlException e) when (e.Number == 1062) { return Results.Conflict(); }
        return await StartSession(ctx, db, player, hash, data.Username);
    }

    private static async Task<IResult> Login(HttpContext ctx, Credentials data,
        MySqlDataSource db, IPasswordHasher<string> hasher)
    {
        if (!Valid(data)) return Results.BadRequest();
        var row = await Find(db, data.Username);
        if (row is null)
        {
            // Perform one password derivation for unknown usernames as well.
            hasher.HashPassword("", data.Password);
            return Results.Unauthorized();
        }
        if (hasher.VerifyHashedPassword(row.Id, row.Hash, data.Password) == PasswordVerificationResult.Failed)
            return Results.Unauthorized();
        return await StartSession(ctx, db, row.Id, row.Hash, row.Name);
    }

    private static async Task<Account?> Find(MySqlDataSource db, string name)
    {
        await using var cmd = db.CreateCommand(
            "SELECT player,password_hash,username FROM accounts WHERE username=@name");
        cmd.Parameters.Add(new MySqlParameter("@name", name));
        await using var reader = await cmd.ExecuteReaderAsync();
        return await reader.ReadAsync() ? new Account(reader.GetString(0), reader.GetString(1), reader.GetString(2)) : null;
    }

    private static async Task<IResult> ChangePassword(HttpContext ctx, PasswordUpdate data,
        MySqlDataSource db, IPasswordHasher<string> hasher)
    {
        if (ctx.User.Identity?.Name is not { } name) return Results.Unauthorized();
        if (!ValidPassword(data.CurrentPassword) || !ValidPassword(data.NewPassword) ||
            data.CurrentPassword == data.NewPassword) return Results.BadRequest();
        var row = await Find(db, name);
        if (row is null ||
            hasher.VerifyHashedPassword(row.Id, row.Hash, data.CurrentPassword) == PasswordVerificationResult.Failed)
            return Results.Unauthorized();

        var newHash = hasher.HashPassword(row.Id, data.NewPassword);
        await using var connection = await db.OpenConnectionAsync();
        await using var transaction = await connection.BeginTransactionAsync();
        await using var update = new MySqlCommand(
            "UPDATE accounts SET password_hash=@new WHERE player=@p AND password_hash=@old", connection, transaction);
        update.Parameters.AddWithValue("@new", newHash);
        update.Parameters.AddWithValue("@p", row.Id);
        update.Parameters.AddWithValue("@old", row.Hash);
        if (await update.ExecuteNonQueryAsync() != 1) return Results.Unauthorized();
        await using var revoke = new MySqlCommand(
            "DELETE FROM account_sessions WHERE player=@p AND id<>@session", connection, transaction);
        revoke.Parameters.AddWithValue("@p", row.Id);
        revoke.Parameters.AddWithValue("@session", ctx.User.FindFirstValue(Session));
        await revoke.ExecuteNonQueryAsync();
        await transaction.CommitAsync();
        return Results.NoContent();
    }

    private static async Task<IResult> StartSession(HttpContext ctx, MySqlDataSource db,
        string player, string hash, string name)
    {
        // Check the credential again inside the insert in case a password changed concurrently.
        var id = NewId();
        await using var cmd = db.CreateCommand("""
            INSERT INTO account_sessions (id,player,expires_at)
            SELECT @id,player,UTC_TIMESTAMP()+INTERVAL 14 DAY FROM accounts
            WHERE player=@p AND password_hash=@hash
            """);
        cmd.Parameters.Add(new MySqlParameter("@id", id));
        cmd.Parameters.Add(new MySqlParameter("@p", player));
        cmd.Parameters.Add(new MySqlParameter("@hash", hash));
        if (await cmd.ExecuteNonQueryAsync() != 1) return Results.Unauthorized();
        await RevokeCurrent(ctx, db);
        var identity = new ClaimsIdentity([
            new Claim(ClaimTypes.NameIdentifier, player),
            new Claim(ClaimTypes.Name, name),
            new Claim(Session, id)
        ], Scheme);
        await ctx.SignInAsync(Scheme, new ClaimsPrincipal(identity),
            new AuthenticationProperties { IsPersistent = true });
        return Results.Ok(new { username = name });
    }

    internal static async Task ValidateSession(CookieValidatePrincipalContext ctx)
    {
        var db = ctx.HttpContext.RequestServices.GetRequiredService<MySqlDataSource>();
        await using var cmd = db.CreateCommand("""
            SELECT 1 FROM account_sessions WHERE id=@id AND player=@p AND expires_at>UTC_TIMESTAMP()
            """);
        cmd.Parameters.Add(new MySqlParameter("@id", ctx.Principal?.FindFirstValue(Session)));
        cmd.Parameters.Add(new MySqlParameter("@p", ctx.Principal?.FindFirstValue(ClaimTypes.NameIdentifier)));
        if (await cmd.ExecuteScalarAsync() is null)
        {
            ctx.RejectPrincipal();
            await ctx.HttpContext.SignOutAsync(Scheme);
        }
    }

    private static async Task RevokeCurrent(HttpContext ctx, MySqlDataSource db)
    {
        if (ctx.User.FindFirstValue(Session) is not { } id) return;
        await using var cmd = db.CreateCommand("DELETE FROM account_sessions WHERE id=@id");
        cmd.Parameters.Add(new MySqlParameter("@id", id));
        await cmd.ExecuteNonQueryAsync();
    }

    private static async Task<IResult> Logout(HttpContext ctx, MySqlDataSource db)
    {
        await RevokeCurrent(ctx, db);
        await ctx.SignOutAsync(Scheme);
        return Results.NoContent();
    }

    private static async Task<IResult> Leaderboard(MySqlDataSource db)
    {
        await using var cmd = db.CreateCommand("""
            SELECT a.username, COALESCE(JSON_LENGTH(s.state,'$.words'),0) AS score
            FROM accounts a LEFT JOIN saves s ON s.player=a.player
            ORDER BY score DESC, a.username ASC LIMIT 100
            """);
        await using var reader = await cmd.ExecuteReaderAsync();
        var rows = new List<Standing>();
        while (await reader.ReadAsync()) rows.Add(new Standing(reader.GetString(0), reader.GetInt32(1)));
        return Results.Ok(rows);
    }

    public record Credentials(string Username, string Password);
    public record PasswordUpdate(string CurrentPassword, string NewPassword);
    private record Account(string Id, string Hash, string Name);
    private record Standing(string Username, int Score);
}
