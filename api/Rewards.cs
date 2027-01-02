using static Store;

enum Objective
{
    VisitLocation, InteractObject, TalkToNPC, CollectItem, LearnVocabulary, AnswerQuestion,
    CompleteDialogue, CompleteSpeaking, CompleteWriting, CompleteListening, CompleteReading,
    SubmitForm, ReturnHome, WalkDog, ExploreDistrict
}

record ClaimInput(string PeriodKey);
static partial class Progress
{
    static readonly TimeZoneInfo Zone = TimeZoneInfo.FindSystemTimeZoneById("Asia/Ho_Chi_Minh");
    static readonly Dictionary<string, int> Amounts = new()
    {
        ["Independent"] = 5,
        ["Assisted"] = 2,
        ["Review"] = 8,
        ["Dialogue"] = 15,
        ["daily"] = 30,
        ["weekly"] = 150,
        ["monthly"] = 500,
        ["Chart"] = 25
    };
    static int[] Days = [1, 3, 7, 14, 30, 60, 90];
    static string Algorithm = "intervals-v1";
    static void Configure(IConfiguration config)
    {
        foreach (string k in Amounts.Keys.ToArray()) Amounts[k] = Math.Clamp(config.GetValue("XP:" + k, Amounts[k]), 0, 10000);
        Days = config.GetSection("Review:Days").Get<int[]>() ?? Days;
        Algorithm = config["Review:Version"] ?? Algorithm;
        Check(Days.Length > 0 && Days.All(n => n is > 0 and <= 3650) && Algorithm.Length is > 0 and <= 32, "review config");
    }
    internal static DateTime Start(DateTime utc, string period)
    {
        var day = TimeZoneInfo.ConvertTimeFromUtc(utc, Zone).Date;
        var start = period switch
        {
            "daily" => day,
            "weekly" => day.AddDays(-(((int)day.DayOfWeek + 6) % 7)),
            "monthly" => day.AddDays(1 - day.Day),
            "all" => new DateTime(1001, 1, 1),
            _ => throw new Rejected(400, "period")
        };
        return TimeZoneInfo.ConvertTimeToUtc(start, Zone);
    }
    static string Period(Store s, string id) => TimeZoneInfo.ConvertTimeFromUtc(Start(s.Now, id), Zone).ToString("yyyy-MM-dd", System.Globalization.CultureInfo.InvariantCulture);

    static async Task<int> Credit(Store s, string kind, string id, string period, string rule)
    {
        if (await s.One("SELECT 1 FROM reward_ledger WHERE player=@p AND sourceType=@a0 AND sourceId=@a1 AND periodKey=@a2", kind, id, period) != null) return 0;
        int amount = Amounts[rule];
        await s.Run("INSERT INTO reward_ledger VALUES(UUID(),@p,'XP',@a0,@a1,@a2,@a3,@now)", kind, id, period, amount);
        return amount;
    }
    static async Task<Dictionary<string, int>> Goal(Store s, string id) =>
        Parse<Dictionary<string, int>>(await s.One("SELECT requirements FROM quest_definitions WHERE questId=@a0", id) ?? throw new Rejected(404, "quest"));
    static async Task<object> Quest(Store s, string id, string? claim = null)
    {
        var goals = await Goal(s, id);
        var key = Period(s, id);
        var counts = goals.ToDictionary(k => k.Key, k => 0);
        foreach (var r in await s.Rows("""
            SELECT objective,COUNT(*) n FROM player_quest_objectives
            WHERE player=@p AND questId=@a0 AND periodKey=@a1 GROUP BY objective
            """, id, key)) counts[(string)r["objective"]!] = Convert.ToInt32(r["n"]);
        bool complete = goals.All(pair => counts[pair.Key] >= pair.Value);
        var row = (await s.Rows("SELECT claimedAt FROM player_quests WHERE player=@p AND questId=@a0 AND periodKey=@a1", id, key)).FirstOrDefault();
        bool claimed = row?["claimedAt"] != null;
        int xp = 0;
        if (claim != null)
        {
            Check(claim == key && complete, "inactive or incomplete", 409);
            xp = await Credit(s, "quest", id, key, id);
            claimed = true;
        }
        if (complete)
        {
            await s.Run("""
                UPDATE player_quests SET completedAt=COALESCE(completedAt,@now),claimedAt=IF(@a2,COALESCE(claimedAt,@now),claimedAt)
                WHERE player=@p AND questId=@a0 AND periodKey=@a1
                """, id, key, claimed);
        }
        return new { questId = id, periodKey = key, goals, counts, status = claimed ? "Claimed" : complete ? "Completed" : row == null ? "Available" : "Active", xp };
    }
    static async Task Track(Store s, string id, string objective, string target)
    {
        var key = Period(s, id);
        await s.Run("""
            INSERT INTO player_quests VALUES(@p,@a0,@a1,1,0,JSON_ARRAY(),@now,@now,NULL,NULL)
            ON DUPLICATE KEY UPDATE updatedAt=@now;
            INSERT INTO player_quest_objectives VALUES(@p,@a0,@a1,@a2,@a3,@now)
            ON DUPLICATE KEY UPDATE createdAt=createdAt
            """, id, key, objective, target);
        await Quest(s, id);
    }

    static async Task<int> Score(Store s, LearningEvent e, string? word, string sense, string? q, string status)
    {
        bool correct = status.StartsWith("correct-");
        if (!correct && status != "incorrect") return 0;
        if (word != null)
        {
            var row = (await s.Rows("""
                SELECT masteryLevel,nextReviewAt FROM vocabulary_progress WHERE player=@p AND vocabularyId=@a0 AND senseId=@a1
                """, word, sense))[0];
            var next = (DateTime?)row["nextReviewAt"];
            bool due = next != null && next <= s.Now;
            bool assisted = status == "correct-after-hint";
            int level = (int)row["masteryLevel"]!;
            if (!correct) level = 0;
            else if (!assisted && (next == null || due)) level = Math.Min(level + 1, Days.Length);
            var scheduled = correct && next != null && !due ? next.Value : s.Now.AddDays(Days[Math.Max(0, level - 1)]);
            await s.Run("""
                UPDATE vocabulary_progress SET lastReviewedAt=@now,nextReviewAt=@a2,algorithmVersion=@a3,
                correctCount=correctCount+@a4,incorrectCount=incorrectCount+@a5,
                consecutiveCorrect=IF(@a4,consecutiveCorrect+1,0),independentCorrectCount=independentCorrectCount+@a6,
                assistedCorrectCount=assistedCorrectCount+@a7,masteryLevel=@a8,status='learning'
                WHERE player=@p AND vocabularyId=@a0 AND senseId=@a1
                """, word, sense, scheduled, Algorithm, correct ? 1 : 0, correct ? 0 : 1, correct && !assisted ? 1 : 0, assisted ? 1 : 0, level);
            if (!correct) return 0;
            await Track(s, "daily", "word", word);
            return await Credit(s, "question", q!, Period(s, "daily"), due ? "Review" : assisted ? "Assisted" : "Independent");
        }
        if (!correct) return 0;
        if (e.EventType == "CompleteChart")
        {
            await Track(s, "monthly", "chart", q!);
            return await Credit(s, "chart", q!, Period(s, "monthly"), "Chart");
        }
        if (e.EventType == "CompleteDialogue")
        {
            await Milestones.Talk(s, q!);
            if (q!.StartsWith("city:staff:"))
            {
                await Track(s, "weekly", "staff", e.NpcId!);
                await Track(s, "monthly", "district", e.NpcId!.Split('-')[0]);
            }
            return await Credit(s, "dialogue", q, Period(s, "weekly"), "Dialogue");
        }
        return 0;
    }
    static async Task<object> Board(Store s, string period, int limit, int offset)
    {
        Check(limit is >= 1 and <= 100 && offset is >= 0 and <= 10000, "pagination");
        return await s.Rows("""
            SELECT a.username, SUM(r.amount) AS xp FROM reward_ledger r JOIN accounts a ON a.player=r.player
            WHERE r.createdAt>=@a0 GROUP BY a.username ORDER BY xp DESC,a.username ASC LIMIT @a1 OFFSET @a2
            """, Start(s.Now, period), limit, offset);
    }
}
