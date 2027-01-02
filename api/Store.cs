using MySqlConnector;
using System.Text.Json;
using System.Security.Cryptography;
using System.Text;

sealed class Rejected(int code, string reason, long? version = null) : Exception(reason)
{
    public int Code => code;
    public object Body => new { error = Message, currentVersion = version };
}

sealed class Store(MySqlConnection db, MySqlTransaction? tx = null, string player = "")
{
    public readonly string Player = player;
    public readonly DateTime Now = DateTime.UtcNow;
    public static readonly JsonSerializerOptions Web = new(JsonSerializerDefaults.Web);
    public static string Json(object value) => JsonSerializer.Serialize(value, Web);
    public static T Parse<T>(string value) => JsonSerializer.Deserialize<T>(value, Web)!;
    public static void Check(bool ok, string reason, int code = 400)
    {
        if (!ok) throw new Rejected(code, reason);
    }

    MySqlCommand Command(string sql, object?[] args)
    {
        var cmd = new MySqlCommand(sql, db, tx);
        cmd.Parameters.AddWithValue("@p", Player);
        cmd.Parameters.AddWithValue("@now", Now);
        for (int i = 0; i < args.Length; i++) cmd.Parameters.AddWithValue("@a" + i, args[i] ?? DBNull.Value);
        return cmd;
    }
    public async Task<int> Run(string sql, params object?[] args)
    {
        await using var cmd = Command(sql, args);
        return await cmd.ExecuteNonQueryAsync();
    }
    public async Task<string?> One(string sql, params object?[] args)
    {
        await using var cmd = Command(sql, args);
        return (await cmd.ExecuteScalarAsync()) is { } v && v != DBNull.Value ? v.ToString() : null;
    }
    public async Task<List<Dictionary<string, object?>>> Rows(string sql, params object?[] args)
    {
        await using var cmd = Command(sql, args);
        await using var r = await cmd.ExecuteReaderAsync();
        var rows = new List<Dictionary<string, object?>>();
        while (await r.ReadAsync())
        {
            var row = new Dictionary<string, object?>();
            for (int i = 0; i < r.FieldCount; i++) row[r.GetName(i)] = r.IsDBNull(i) ? null :
                r.GetValue(i) is DateTime d ? DateTime.SpecifyKind(d, DateTimeKind.Utc) : r.GetValue(i);
            rows.Add(row);
        }
        return rows;
    }

    public static async Task Migrate(MySqlConnection db)
    {
        var s = new Store(db);
        Check(await s.One("SELECT GET_LOCK('maple.migrations',30)") == "1", "migration lock");
        try
        {
            await s.Run("CREATE TABLE IF NOT EXISTS schema_migrations(version VARCHAR(100) PRIMARY KEY, appliedAt DATETIME NOT NULL)");
            var assembly = typeof(Store).Assembly;
            foreach (var name in assembly.GetManifestResourceNames().Where(n => n.EndsWith(".sql")).Order())
            {
                if (await s.One("SELECT version FROM schema_migrations WHERE version=@a0", name) != null) continue;
                using var file = new StreamReader(assembly.GetManifestResourceStream(name)!);
                var sql = await file.ReadToEndAsync();
                if (name.EndsWith(".006.sql", StringComparison.Ordinal))
                {
                    // MySQL DDL commits separately. Verify definitions when resuming a partial run.
                    foreach (var ddl in sql.Split(';',StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries))
                    {
                        var definition = System.Text.RegularExpressions.Regex.Match(ddl,
                            @"^CREATE INDEX (\w+) ON (\w+)\(([a-zA-Z,]+)\)$");
                        Check(definition.Success,"index statement");
                        var existing = await s.One("""
                            SELECT GROUP_CONCAT(column_name ORDER BY seq_in_index)
                            FROM information_schema.statistics
                            WHERE table_schema=DATABASE() AND table_name=@a0 AND index_name=@a1
                            """,definition.Groups[2].Value,definition.Groups[1].Value);
                        if (existing==null) await s.Run(ddl);
                        else Check(existing==definition.Groups[3].Value,"index drift");
                    }
                }
                else await s.Run(sql);
                await s.Run("INSERT INTO schema_migrations VALUES(@a0,@now)", name);
            }
        }
        finally { await s.One("SELECT RELEASE_LOCK('maple.migrations')"); }
    }

    // All state changes for one player take the same short row lock before reading.
    public static async Task<object> Write(MySqlDataSource source, string player, Func<Store, Task<object>> work)
    {
        await using var db = await source.OpenConnectionAsync();
        await using var tx = await db.BeginTransactionAsync(System.Data.IsolationLevel.ReadCommitted);
        var s = new Store(db, tx, player);
        Check(await s.One("SELECT player FROM accounts WHERE player=@p FOR UPDATE") != null, "login", 401);
        var result = await work(s);
        await tx.CommitAsync();
        return result;
    }

    public async Task<object> Once(string? id, object payload, Func<Task<object>> work)
    {
        Check(Valid(id), "eventId");
        var hash = SHA256.HashData(Encoding.UTF8.GetBytes(Json(payload)));
        var prior = await One("SELECT IF(digest=@a1,response,'conflict') FROM learning_events WHERE player=@p AND eventId=@a0", id, hash);
        Check(prior != "conflict", "eventId reused", 409);
        if (prior != null) return Parse<JsonElement>(prior);
        var result = await work();
        await Run("INSERT INTO learning_events VALUES(@p,@a0,@a1,@a2,@now)", id, hash, Json(result));
        return result;
    }
    public static bool Valid(string? id) => id is { Length: > 0 and <= 128 } && id.Trim() == id && !id.Any(char.IsControl);
}
