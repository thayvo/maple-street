record Clip(string AudioId, string AssetVersion, string FilePath, double Duration, string Language,
    string? Accent, string? SpeakerId, string? VocabularyId, string? SentenceId, string? DialogueId,
    string Checksum, string Availability);

static class Audio
{
    public static void Map(WebApplication app)
    {
        using var file = new StreamReader(typeof(Audio).Assembly.GetManifestResourceStream("api.audio.json")!);
        var catalog = Store.Parse<Clip[]>(file.ReadToEnd()).ToDictionary(c => c.AudioId);
        string root = (app.Configuration["Audio:BaseUrl"] ?? "").TrimEnd('/');
        if (root != "" && (!Uri.TryCreate(root, UriKind.Absolute, out var uri) ||
            uri.Scheme != "https" || uri.UserInfo != "" || uri.Query != "" || uri.Fragment != ""))
            throw new InvalidOperationException("Audio base must be a public HTTPS prefix");
        app.MapGet("/api/v1/audio/{audioId}", (string audioId) =>
        {
            if (!catalog.TryGetValue(audioId, out var clip)) return Results.NotFound();
            bool available = app.Environment.WebRootFileProvider.GetFileInfo(clip.FilePath).Exists;
            var availability = root != "" ? "cdn-configured" : available ? "local" : "missing";
            return Results.Ok(new
            {
                clip.AudioId, clip.AssetVersion, clip.FilePath, clip.Duration, clip.Language, clip.Accent,
                clip.SpeakerId, clip.VocabularyId, clip.SentenceId, clip.DialogueId, clip.Checksum, availability,
                url = availability == "missing" ? null : $"{root}/{clip.FilePath}?v={clip.AssetVersion}"
            });
        });
    }
}
