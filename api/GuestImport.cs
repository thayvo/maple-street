using System.Security.Cryptography;
using System.Text;
using static Store;

record ConfirmImport(string EventId, string PreviewId, bool Confirm);
static class GuestImport
{
    public static async Task<object> Handle(Store s, HttpContext h, ConfirmImport? request)
    {
        if (!h.Request.Cookies.TryGetValue("maple", out var token) || token.Length != 64)
            throw new Rejected(404, "guest cookie");
        string key = Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(token)));
        string raw = await s.One("SELECT state FROM saves WHERE player=@a0 FOR UPDATE", key)
            ?? throw new Rejected(404, "guest save");
        string previewId = Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(s.Player + key + raw)));
        var save = Parse<Save>(raw);
        var ids = (save.Words ?? []).OfType<string>().Select(Registry.Resolve).Where(Registry.Exists).Distinct().ToArray();
        if (request == null) return new { previewId, recognized = ids.Length, total = save.Words?.Length ?? 0 };
        return await s.Once(request.EventId, request, async () =>
        {
            Check(request.Confirm && request.PreviewId == previewId, "review guest preview again", 409);
            // Copy recognized bookmarks only. No credit, reviews, quest flags or XP.
            if (ids.Length > 0) await s.Run("""
                INSERT INTO vocabulary_progress(player,vocabularyId,status,firstSeenAt,savedAt,updatedAt)
                SELECT @p,v,'saved',@now,@now,@now FROM JSON_TABLE(@a0,'$[*]' COLUMNS(v VARCHAR(128) PATH '$')) AS incoming
                ON DUPLICATE KEY UPDATE
                  version=IF(savedAt IS NULL,version+1,version),updatedAt=IF(savedAt IS NULL,@now,updatedAt),
                  status=IF(status='seen','saved',status),savedAt=COALESCE(savedAt,@now)
                """, Json(ids));
            return new { recognized = ids.Length, xp = 0 };
        });
    }
}
