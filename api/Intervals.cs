using static Store;

record Card(int Level, int Errors, DateTime? Due, DateTime? Promotion, bool Retry, string State);
static class Intervals
{
    // Immediate mistakes and the long-term clock have independent due dates.
    internal static Card Next(Card c, DateTime at, string status, int hint, int[] days)
    {
        bool wrong = status == "incorrect";
        if (wrong || status == "correct-after-hint")
            return new(0, c.Errors + (wrong ? 1 : 0), at.AddDays(days[0] / (wrong ? 1.0 : 1.0 + hint)),
                c.Promotion, wrong || c.Retry, "needs-review");
        if (status != "correct-independently") return c;
        if (c.Due > at && c.State != "needs-review" && !c.Retry) return c;
        bool promote = c.Promotion == null || at >= c.Promotion.Value.AddDays(days[0]);
        int level = promote ? c.Level + 1 : c.Level;
        int index = Math.Clamp(level - 1 - Math.Min(2, c.Errors / 2), 0, days.Length - 1);
        return new(level, c.Errors, at.AddDays(days[index]), promote ? at : c.Promotion, false,
            level >= days.Length && index == days.Length - 1 ? "mastered" : level >= 3 ? "familiar" : "learning");
    }

    public static async Task<bool> Record(Store s, string q, string? word, string sense, string status, int hint, int[] days, string algorithm)
    {
        bool wrong = status == "incorrect", independent = status == "correct-independently", assisted = status == "correct-after-hint";
        var retry = (await s.Rows("SELECT * FROM question_reviews WHERE player=@p AND questionId=@a0", q)).FirstOrDefault();
        bool pending = Convert.ToBoolean(retry?["needsImmediateRetry"]);
        bool due = false;
        DateTime? promotion = (DateTime?)retry?["lastPromotionAt"];
        if (word != null)
        {
            var row = (await s.Rows("""
                SELECT masteryLevel,incorrectCount,nextReviewAt,status FROM vocabulary_progress
                WHERE player=@p AND vocabularyId=@a0 AND senseId=@a1
                """, word, sense))[0];
            var card = new Card((int)row["masteryLevel"]!, (int)row["incorrectCount"]!, (DateTime?)row["nextReviewAt"],
                promotion, pending, (string)row["status"]!);
            due = card.Due <= s.Now && !pending;
            var next = Next(card, s.Now, status, hint, days);
            promotion = next.Promotion;
            await s.Run("""
                UPDATE vocabulary_progress SET lastReviewedAt=@now,nextReviewAt=@a2,algorithmVersion=@a3,
                correctCount=correctCount+@a4,incorrectCount=@a5,consecutiveCorrect=IF(@a6,consecutiveCorrect+1,0),
                independentCorrectCount=independentCorrectCount+@a6,assistedCorrectCount=assistedCorrectCount+@a7,
                masteryLevel=@a8,status=@a9 WHERE player=@p AND vocabularyId=@a0 AND senseId=@a1
                """, word, sense, next.Due, algorithm, wrong ? 0 : 1, next.Errors, independent ? 1 : 0, assisted ? 1 : 0, next.Level, next.State);
        }
        await s.Run("""
            INSERT INTO question_reviews(player,questionId,vocabularyId,senseId,needsImmediateRetry,lastAttemptAt,
            lastIndependentSuccessAt,lastPromotionAt,resolvedAt) VALUES(@p,@a0,@a1,@a2,@a3,@now,@a4,@a5,@a6)
            ON DUPLICATE KEY UPDATE needsImmediateRetry=@a3,lastAttemptAt=@now,
            lastIndependentSuccessAt=COALESCE(@a4,lastIndependentSuccessAt),lastPromotionAt=@a5,
            resolvedAt=IF(@a3,NULL,COALESCE(@a6,resolvedAt))
            """, q, word, sense, wrong || pending && !independent, independent ? s.Now : null, promotion, pending && independent ? s.Now : null);
        return due;
    }
}
