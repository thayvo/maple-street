using System.Security.Claims;
using MySqlConnector;
using static Store;

static partial class Progress
{
    public static void Map(WebApplication app, MySqlDataSource source)
    {
        var api = app.MapGroup("/api/v1");
        api.AddEndpointFilter(async (ctx, next) =>
        {
            var h = ctx.HttpContext;
            var id = h.User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (id == null) return Results.Unauthorized();
            if (h.Request.Method != "GET" && h.Request.Headers["X-Maple-Player"] != id) return Results.StatusCode(403);
            try
            {
                await Write(source, id, async s => { await Journey.Import(s); return true; });
                return await next(ctx);
            }
            catch (Rejected e) { return Results.Json(e.Body, statusCode: e.Code); }
        });
        string Id(HttpContext h) => h.User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        Task<object> With(HttpContext h, Func<Store, Task<object>> action) => Write(source, Id(h), action);
        Configure(app.Configuration);
        LevelSize = Math.Clamp(app.Configuration.GetValue("Game:XpPerLevel", 100), 1, 100000);
        for (int i = 0; i < Titles.Length; i++) Titles[i] = app.Configuration["Game:Titles:" + i] ?? Titles[i];
        api.MapGet("/bootstrap", (HttpContext h, MySqlDataSource _) => With(h, s => Bootstrap(s, h.User.Identity!.Name!)));
        api.MapGet("/learning/analytics", (HttpContext h, DateOnly? from, DateOnly? to, string? period) => With(h, s => Analytics(s, from, to, period)));
        api.MapPut("/profile", (HttpContext h, Settings settings) => With(h, s => UpdateProfile(s, settings)));
        app.MapGet("/api/v1/content/manifest", () => Registry.Data.Manifest);
        api.MapGet("/guest-import/preview", (HttpContext h, MySqlDataSource _) => With(h, s => GuestImport.Handle(s, h, null)));
        api.MapPost("/guest-import/confirm", (HttpContext h, ConfirmImport request) => With(h, s => GuestImport.Handle(s, h, request)));
        foreach (var path in new[] { "inventory", "relationships", "pets", "achievements", "fast-travel", "worlds/maple/progress" })
            api.MapGet("/" + path, (HttpContext h, MySqlDataSource _) => With(h, s => Milestones.Read(s, path)));
        api.MapGet("/learning/statistics", (HttpContext h, MySqlDataSource _) => With(h, async s =>
            (await s.Rows("SELECT COUNT(*) attempts,COUNT(IF(status LIKE 'correct-%',1,NULL)) correct,COUNT(IF(status='incorrect',1,NULL)) incorrect FROM learning_attempts WHERE player=@p"))[0]));
        api.MapGet("/quests", (HttpContext h, MySqlDataSource _) => With(h, async s => new object[]{
            await Journey.Milo(s),await Quest(s,"daily"),await Quest(s,"weekly"),await Quest(s,"monthly")}));
        api.MapPost("/quests/{id}/claim", (HttpContext h, string id, ClaimInput input) => With(h, s =>
            Quest(s, id, input.PeriodKey ?? throw new Rejected(400, "periodKey"))));
        api.MapGet("/leaderboards", (HttpContext h, string? period, int? limit, int? offset) => With(h, s => Board(s, period ?? "all", limit ?? 50, offset ?? 0)));
        api.MapPost("/auth/logout-others", (HttpContext h, MySqlDataSource _) => With(h, async s =>
            new { revoked = await s.Run("DELETE FROM account_sessions WHERE player=@p AND id<>@a0", h.User.FindFirstValue("session_id")) }));
        api.MapGet("/profile", (HttpContext h, MySqlDataSource _) => With(h, async s => await Profile(s, h.User.Identity!.Name!, await Journey.Restore(s))));
        api.MapGet("/worlds/maple/state", (HttpContext h, MySqlDataSource _) => With(h, async s => await Journey.Restore(s)));
        api.MapPut("/worlds/maple/state", (HttpContext h, World w) => With(h, s => Journey.Move(s, w)));
        api.MapGet("/quests/milo", (HttpContext h, MySqlDataSource _) => With(h, async s => await Journey.Milo(s)));
        api.MapPost("/quests/milo/actions", (HttpContext h, ActionInput a) => With(h, s => Journey.Act(s, a)));
        api.MapPost("/learning/events", (HttpContext h, LearningEvent e) => With(h, s => Learn(s, e))).RequireRateLimiting("events");
        api.MapPost("/learning/events/batch", async (HttpContext h, System.Text.Json.JsonElement[] events) =>
        {
            Check(events.Length is > 0 and <= 50, "batch size");
            var output = new List<object>();
            foreach (var raw in events)
            {
                LearningEvent? e = null;
                try
                {
                    e = Parse<LearningEvent>(raw.GetRawText());
                    if (e == null) throw new Rejected(400, "event");
                    var body = await With(h, s => Learn(s, e));
                    output.Add(new { e.EventId, code = 200, body });
                }
                catch (System.Text.Json.JsonException)
                {
                    output.Add(new { eventId = (string?)null, code = 400, body = new { error = "invalid event schema" } });
                }
                catch (Rejected x) { output.Add(new { eventId = e?.EventId, code = x.Code, body = x.Body }); }
            }
            return output;
        }).RequireRateLimiting("events");
        foreach (var path in new[] { "vocabulary/progress", "learning/attempts", "learning/mistakes", "reviews/due", "reviews/schedule", "reviews/immediate" })
            api.MapGet("/" + path, (HttpContext h, int? limit, long? cursor) => With(h, s => Page(s, path, limit ?? 50, cursor ?? 0)));
    }
    static async Task<object> Page(Store s, string path, int limit, long cursor)
    {
        Check(limit is > 0 and <= 100 && cursor >= 0, "pagination");
        string table = path.StartsWith("learning") ? "learning_attempts" : "vocabulary_progress";
        string where = path switch
        {
            "learning/mistakes" => " AND status='incorrect'",
            "reviews/immediate" => " AND needsImmediateRetry=1",
            "reviews/due" => " AND nextReviewAt<=@now",
            "reviews/schedule" => " AND nextReviewAt IS NOT NULL",
            _ => ""
        };
        string select = table == "learning_attempts" ? "SELECT * FROM learning_attempts" : """
            SELECT v.*,r.questionId,COALESCE(r.needsImmediateRetry,0) needsImmediateRetry,
              r.lastAttemptAt,r.lastIndependentSuccessAt,r.resolvedAt
            FROM vocabulary_progress v LEFT JOIN question_reviews r USING(player,vocabularyId,senseId)
            """;
        string id = table == "learning_attempts" ? "id" : "v.id";
        if (path == "reviews/immediate")
        {
            select = "SELECT r.*,v.nextReviewAt,v.masteryLevel,v.consecutiveCorrect,v.incorrectCount,v.assistedCorrectCount,v.algorithmVersion FROM question_reviews r LEFT JOIN vocabulary_progress v USING(player,vocabularyId,senseId)";
            id = "r.id";
        }
        var items = await s.Rows($"{select} WHERE player=@p AND {id}>@a0 {where} ORDER BY {id} LIMIT @a1", cursor, limit + 1);
        foreach (var item in items) if (item.ContainsKey("needsImmediateRetry")) item["needsImmediateRetry"] = Convert.ToBoolean(item["needsImmediateRetry"]);
        object? nextCursor = null;
        if (items.Count > limit) { items.RemoveAt(limit); nextCursor = items[^1]["id"]; }
        foreach (var item in items) item.Remove("player");
        return new { items, nextCursor };
    }
}
