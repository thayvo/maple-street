using static Store;
using System.Text.Json.Serialization;

[JsonUnmappedMemberHandling(JsonUnmappedMemberHandling.Disallow)]
record Settings(string DisplayName, string AvatarRef = "default", string PreferredLanguage = "vi",
    string PreferredDifficulty = "practice", int AudioVolume = 80, bool Muted = false,
    bool ReducedMotion = false, bool HighContrast = false, bool Captions = true, long Version = 0);

static partial class Progress
{
    static readonly string[] Titles = ["New Resident", "Local Explorer", "City Adventurer", "Confident Speaker", "Community Helper", "Maple Street Veteran"];
    static int LevelSize = 100;
    static async Task<object> UpdateProfile(Store s, Settings input)
    {
        Check(input.DisplayName is { Length: >= 1 and <= 48 } && !string.IsNullOrWhiteSpace(input.DisplayName) &&
            !input.DisplayName.Any(char.IsControl) && Valid(input.AvatarRef) && input.AvatarRef.All(c => char.IsAsciiLetterOrDigit(c) || c is '-' or '_')
            && input.PreferredLanguage is "en" or "vi" && input.PreferredDifficulty is "beginner" or "practice" or "challenge"
            && input.AudioVolume is >= 0 and <= 100, "settings");
        var current = long.Parse(await s.One("SELECT version FROM player_profiles WHERE player=@p") ?? "0");
        if (input.Version != current) throw new Rejected(409, "profile version", current);
        var settings = input with { DisplayName = input.DisplayName.Trim(), Version = current + 1 };
        await s.Run("""
            INSERT INTO player_profiles VALUES(@p,@a0,@a1,@now)
            ON DUPLICATE KEY UPDATE settings=@a0,version=@a1,updatedAt=@now
            """, Json(settings), settings.Version);
        return settings;
    }
    static async Task<long> Count(Store s, string sql) => long.Parse(await s.One(sql) ?? "0");
    static async Task<object> Profile(Store s, string username, World world)
    {
        var raw = await s.One("SELECT settings FROM player_profiles WHERE player=@p");
        var settings = raw == null ? new Settings(username) : Parse<Settings>(raw);
        long totalXp = await Count(s, "SELECT SUM(amount) FROM reward_ledger WHERE player=@p");
        int level = (int)Math.Min(50, totalXp / LevelSize + 1);
        int title = level switch { <= 5 => 0, <= 10 => 1, <= 20 => 2, <= 30 => 3, <= 40 => 4, _ => 5 };
        var stats = (await s.Rows("""
            SELECT (SELECT COUNT(*) FROM study_days WHERE player=@p) totalStudyDays,
              (SELECT COUNT(*) FROM player_quests WHERE player=@p AND completedAt IS NOT NULL) completedQuests,
              (SELECT COUNT(DISTINCT vocabularyId) FROM vocabulary_progress WHERE player=@p AND status='mastered') vocabularyMastered
            """))[0];
        var local = TimeZoneInfo.ConvertTimeFromUtc(s.Now, Zone).Date;
        int streak = 0;
        var days = await s.Rows("""
            SELECT DATEDIFF(@a0,studyDate) gapDays FROM study_days WHERE player=@p ORDER BY studyDate DESC
            """, local);
        int offset = days.Count > 0 && Convert.ToInt32(days[0]["gapDays"]) == 1 ? 1 : 0;
        foreach (var day in days)
        {
            if (Convert.ToInt32(day["gapDays"]) != streak + offset) break;
            streak++;
        }
        return new
        {
            playerId = s.Player,
            username,
            passwordRecoveryEnabled = false,
            settings,
            level,
            title = Titles[title],
            totalXp,
            currentXp = level == 50 ? 0 : totalXp % LevelSize,
            nextLevelRequirement = level == 50 ? 0 : LevelSize,
            learningStreak = streak,
            totalStudyDays = stats["totalStudyDays"],
            completedQuests = stats["completedQuests"],
            vocabularyMastered = stats["vocabularyMastered"],
            currentDistrict = world.DistrictId
        };
    }
    static async Task<object> Bootstrap(Store s, string username)
    {
        var world = await Journey.Restore(s);
        var m = await Journey.Milo(s);
        var profile = await Profile(s, username, world);
        var sync = (await s.Rows("""
            SELECT MAX(syncTime) lastSync FROM (
            SELECT MAX(receivedAt) syncTime FROM learning_events WHERE player=@p
            UNION ALL SELECT MAX(updatedAt) FROM player_profiles WHERE player=@p
            UNION ALL SELECT MAX(claimedAt) FROM player_quests WHERE player=@p
            UNION ALL SELECT @a0) timesSeen
            """, world.LastPlayedAt))[0]["lastSync"];
        return new
        {
            profile,
            world,
            world.SaveVersion,
            lastSyncAt = sync,
            milo = new { m.QuestId, m.CurrentActionId, m.CurrentStage, m.Status },
            daily = await Quest(s, "daily"),
            weekly = await Quest(s, "weekly"),
            monthly = await Quest(s, "monthly"),
            reviewDueCount = await Count(s, "SELECT COUNT(*) FROM vocabulary_progress WHERE player=@p AND nextReviewAt<=@now"),
            immediateRetryCount = await Count(s, "SELECT COUNT(*) FROM question_reviews WHERE player=@p AND needsImmediateRetry=1"),
            Registry.Data.Manifest.ContentVersion,
            Registry.Data.Manifest.RegistryVersion
        };
    }
    static async Task<object> Analytics(Store s, DateOnly? from, DateOnly? to, string? period)
    {
        var today = DateOnly.FromDateTime(TimeZoneInfo.ConvertTimeFromUtc(s.Now, Zone));
        var end = to ?? today;
        var start = from ?? today.AddDays(-29);
        Check(start.Year >= 1001 && start <= end && end <= today && end.DayNumber - start.DayNumber <= 365, "date range");
        var a = TimeZoneInfo.ConvertTimeToUtc(start.ToDateTime(TimeOnly.MinValue), Zone);
        var b = TimeZoneInfo.ConvertTimeToUtc(end.AddDays(1).ToDateTime(TimeOnly.MinValue), Zone);
        string format = period switch { "week" => "%x-W%v", "month" => "%Y-%m", "day" or null => "%Y-%m-%d", _ => throw new Rejected(400, "period") };
        var history = await s.Rows("""
            SELECT DATE_FORMAT(DATE_ADD(receivedAt,INTERVAL 7 HOUR),@a2) bucket, COUNT(*) attempts,
              SUM(status='correct-independently') independent, SUM(status='correct-after-hint') assisted,
              SUM(status='incorrect') incorrect
            FROM learning_attempts WHERE player=@p AND receivedAt>=@a0 AND receivedAt<@a1
              AND eventType NOT IN ('ViewHint','ViewModel') GROUP BY bucket ORDER BY bucket
            """, a, b, format);
        long Sum(string key) => history.Sum(row => Convert.ToInt64(row[key]));
        var scored = Sum("independent") + Sum("assisted") + Sum("incorrect");
        double? Rate(string key) => scored == 0 ? null : (double)Sum(key) / scored;
        var words = (await s.Rows("""
            SELECT COUNT(DISTINCT IF(savedAt IS NOT NULL,vocabularyId,NULL)) saved,
              COUNT(DISTINCT IF(correctCount>0,vocabularyId,NULL)) learned,
              COUNT(DISTINCT IF(status='mastered',vocabularyId,NULL)) mastered,
              COUNT(DISTINCT IF(nextReviewAt<=@now,vocabularyId,NULL)) due
            FROM vocabulary_progress WHERE player=@p
            """))[0];
        var errors = await s.Rows("""
            SELECT questionId,COUNT(*) mistakes FROM learning_attempts
            WHERE player=@p AND receivedAt>=@a0 AND receivedAt<@a1 AND status='incorrect' GROUP BY questionId
            """, a, b);
        var weak = errors.Where(x => x["questionId"] is string q && Registry.Data.Topics.ContainsKey(q))
            .GroupBy(x => Registry.Data.Topics[(string)x["questionId"]!])
            .Select(g => new { topic = g.Key, mistakes = g.Sum(x => Convert.ToInt64(x["mistakes"])) })
            .OrderByDescending(x => x.mistakes).ThenBy(x => x.topic).FirstOrDefault();
        return new
        {
            from = start,
            to = end,
            history,
            attempts = Sum("attempts"),
            independentRate = Rate("independent"),
            assistedRate = Rate("assisted"),
            weakestTopic = weak,
            studySeconds = (long?)null,
            grammarErrors = (object?)null,
            current = new
            {
                words,
                npcs = await Count(s, "SELECT COUNT(*) FROM player_milestones WHERE player=@p AND kind='npc'"),
                districts = await Count(s, "SELECT COUNT(*) FROM player_milestones WHERE player=@p AND kind='district'")
            }
        };
    }
}
