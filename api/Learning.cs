using static Store;
using System.Text.Json.Serialization;
using System.Text.RegularExpressions;

[JsonUnmappedMemberHandling(JsonUnmappedMemberHandling.Disallow)]
record LearningEvent(string EventId, string EventType, string SchemaVersion, string ContentVersion,
 string? AttemptId = null, int? AttemptNumber = null, string? SessionId = null, DateTimeOffset? OccurredAt = null,
 string? WorldId = null, string? DistrictId = null, string? SceneId = null, string? ObjectId = null, string? NpcId = null,
 string? QuestId = null, string? VocabularyId = null, string? SenseId = null, string? DialogueId = null, string? ExerciseId = null,
 string? QuestionId = null, int HintLevel = 0, string? Status = null, string? Answer = null, string[]? Answers = null,
 [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] int[]? TurnHintLevels = null,
 [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? RegistryVersion = null);

static partial class Progress
{
    static readonly string[] Statuses = ["correct-independently","correct-after-hint","incorrect","retry-required",
        "model-answer-viewed","open-response-practiced","pending-evaluation"];
    static async Task<object> Learn(Store s, LearningEvent e) => await s.Once(e.EventId, e, async () =>
    {
        var manifest = Registry.Data.Manifest;
        Check(e.SchemaVersion == manifest.SchemaVersion && e.ContentVersion == manifest.ContentVersion &&
            (e.RegistryVersion == null || manifest.CompatibleRegistries.Contains(e.RegistryVersion)), "content update required", 409);
        Check(e.TurnHintLevels == null || e.EventType == "CompleteDialogue" && e.TurnHintLevels.All(n => n is >= 0 and <= 5), "turnHintLevels");
        Check(e.HintLevel is >= 0 and <= 5 && (e.Status == null || Statuses.Contains(e.Status)) &&
            e.AttemptNumber is null or > 0 && e.OccurredAt?.Year is null or >= 1000 &&
            (e.OccurredAt == null || e.OccurredAt <= s.Now.AddMinutes(5)), "metadata");
        foreach (var id in new[]{e.SessionId,e.QuestionId,e.ExerciseId,e.AttemptId,e.DialogueId,e.WorldId,e.DistrictId,
            e.SceneId,e.ObjectId,e.NpcId,e.QuestId,e.VocabularyId,e.SenseId}) Check(id == null || Valid(id), "id");
        Check(e.Answer is null or { Length: <= 256 } && (e.Answers == null || e.Answers.Length <= 16 && e.Answers.All(x => x is { Length: > 0 and <= 256 })), "answer size");
        var word = e.VocabularyId is null ? null : Registry.Resolve(e.VocabularyId);
        if (e.EventType is ("AnswerQuestion" or "Review" or "ViewHint" or "ViewModel") && word == null && e.QuestionId is string question && question.StartsWith("question.sense.") && question.EndsWith(".pilot") && Registry.Data.Keys.ContainsKey(question))
            word = "vocab." + question["question.sense.".Length..^".pilot".Length];
        string sense = e.SenseId ?? "";
        if (word != null)
        {
            Check(Registry.Exists(word), "unknown vocabulary");
            string slug = word[6..];
            Check(sense == "" || sense == "sense." + slug + ".pilot" && Registry.Data.Pilot.Contains(slug) ||
                sense == "sense." + slug + ".original" && Registry.Data.Original.Contains(slug), "unknown sense");
        }
        else Check(sense == "", "missing vocabulary");
        bool saved = e.EventType == "SaveVocabulary";
        Check(e.EventType != "ViewHint" || e.HintLevel > 0, "hintLevel");
        if (saved || e.EventType == "ViewMeaning")
        {
            Check(word != null, "vocabularyId");
            await Touch(s, word!, sense, saved);
            if (saved) await Milestones.Mark(s, "bookmark", word!);
            return new { result = new { status = saved ? "saved" : "seen", xp = 0 } };
        }
        Check(Valid(e.AttemptId), "attemptId");
        Check(await s.One("SELECT 1 FROM learning_attempts WHERE player=@p AND attemptId=@a0", e.AttemptId) == null, "duplicate attempt", 409);
        var q = e.QuestionId;
        string[][]? key = null;
        string[]? answers = e.Answers;
        bool practice = false;
        switch (e.EventType)
        {
            case "AnswerQuestion":
            case "Review":
            case "ViewHint":
            case "ViewModel":
                Check(Valid(q), "questionId");
                if (word != null)
                {
                    string expected = "sense." + word[6..] + ".pilot";
                    Check(Registry.Data.Pilot.Contains(word[6..]) && q == "question." + expected &&
                        (sense == "" || sense == expected) && (e.ExerciseId == null || e.ExerciseId == "exercise." + expected), "question mismatch");
                    sense = expected;
                    key = Registry.Data.Keys[q!];
                    answers = e.Answer == null ? null : [e.Answer];
                }
                break;
            case "CompleteDialogue":
                q = e.DialogueId;
                Check(q != null && (q.StartsWith("dialogue.") || q.StartsWith("city:staff:")) &&
                    Registry.Data.Keys.TryGetValue(q, out key), "dialogue");
                if (q!.StartsWith("city:staff:")) Check(e.NpcId == q[11..], "npc");
                break;
            case "CompleteChart":
                Check(Valid(q) && Registry.Data.Keys.TryGetValue("chart:" + q, out key), "chart");
                answers = e.Answer == null ? null : [e.Answer]; break;
            case "CompleteSpeaking":
            case "CompleteWriting":
            case "CompleteReading":
            case "CompleteListening":
            case "Dictation":
            case "Shadowing":
                practice = true; break;
            default: throw new Rejected(400, "eventType");
        }
        if (e.EventType is not ("AnswerQuestion" or "Review" or "ViewModel" or "ViewHint")) Check(word == null, "unrelated vocabulary");
        int hint = e.EventType == "ViewModel" || e.Status == "model-answer-viewed" ? 5 : e.HintLevel;
        if (e.Status == "correct-after-hint") hint = Math.Max(1, hint);
        Turn[]? turns = null;
        if (e.EventType == "CompleteDialogue")
        {
            Registry.Data.Turns.TryGetValue(q!, out turns);
            if (e.TurnHintLevels != null)
            {
                Check(e.TurnHintLevels.Length == key!.Length, "turnHintLevels");
                hint = Math.Max(hint, e.TurnHintLevels.Max());
            }
        }
        if (q != null)
        {
            var prior = await s.One("""
                SELECT MAX(hintLevel) FROM learning_attempts WHERE player=@p
                AND (questionId=@a0 OR JSON_CONTAINS(@a2,JSON_QUOTE(questionId)))
                AND sessionId <=> @a1 AND (@a1 IS NOT NULL OR receivedAt>=DATE_SUB(@now,INTERVAL 1 DAY))
                """, q, e.SessionId, Json(turns?.Select(t => t.QuestionId) ?? []));
            hint = Math.Max(hint, int.Parse(prior ?? "0"));
        }
        string status = "pending-evaluation";
        if (practice) status = "open-response-practiced";
        else if (hint == 5 && turns == null) status = "model-answer-viewed";
        else if (e.EventType == "ViewHint") status = "retry-required";
        else if (key != null && answers != null && answers.Length == key.Length)
        {
            status = hint == 0 ? "correct-independently" : "correct-after-hint";
            for (int i = 0; i < answers.Length; i++)
            {
                if (turns != null)
                {
                    var decision = Dialogue.Evaluate(turns[i].Intent, answers[i], key[i]);
                    if (decision != "correct-independently") { status = decision; break; }
                }
                else if (!key[i].Any(a => Dialogue.Exact(a) == Dialogue.Exact(answers[i])))
                {
                    status = "incorrect";
                    break;
                }
            }
        }
        bool guided = turns != null && hint == 5 && status == "correct-after-hint";
        if (guided) status = "model-answer-viewed";
        await s.Run("""
            INSERT INTO learning_attempts(player,attemptId,eventId,eventType,questionId,vocabularyId,sessionId,hintLevel,reported,status,occurredAt,receivedAt)
            VALUES(@p,@a0,@a1,@a2,@a3,@a4,@a5,@a6,@a7,@a8,@a9,@now)
            """, e.AttemptId, e.EventId, e.EventType, q, word, e.SessionId, hint, e.Status, status, e.OccurredAt?.UtcDateTime);
        await s.Run("INSERT INTO learning_context VALUES(@p,@a0,@a1)", e.EventId, Json(new { e.SchemaVersion, e.ContentVersion, manifest.RegistryVersion, guided, e.TurnHintLevels, e.AttemptNumber, e.WorldId, e.DistrictId, e.SceneId, e.ObjectId, e.NpcId, e.QuestId, e.ExerciseId, e.DialogueId, senseId = sense }));
        if (status is "incorrect" or "correct-independently" or "correct-after-hint" or "open-response-practiced")
            await s.Run("INSERT INTO study_days VALUES(@p,@a0) ON DUPLICATE KEY UPDATE studyDate=studyDate", TimeZoneInfo.ConvertTimeFromUtc(s.Now, Zone).Date);
        if (word != null) await Touch(s, word, sense, false);
        int xp = await Score(s, e, word, sense, q, status, hint);
        if (guided) return new { result = new { status, xp, storyOnly = true } };
        if (e.EventType == "ViewModel" && q != null && Registry.Data.Turns.ContainsKey(q))
            return new { result = new { status, xp, supportedPhrases = Registry.Data.Keys[q].Select(k => k[0]) } };
        if (turns != null && status is "pending-evaluation" or "retry-required")
            return new { result = new { status, xp, retryOptions = new[] { "rephrase", "supported-phrase" } } };
        return new { result = new { status, xp } };
    });

    static Task<int> Touch(Store s, string word, string sense, bool save) => s.Run("""
        INSERT INTO vocabulary_progress(player,vocabularyId,senseId,status,firstSeenAt,savedAt,updatedAt)
        VALUES(@p,@a0,@a1,IF(@a2,'saved','seen'),@now,IF(@a2,@now,NULL),@now)
        ON DUPLICATE KEY UPDATE status=IF(@a2 AND status='seen','saved',status),
        savedAt=IF(@a2,COALESCE(savedAt,@now),savedAt),updatedAt=@now,version=version+1
        """, word, sense, save);
}
