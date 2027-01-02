using static Store;

// Sparse first encounters. Inventory and unlocks are consequences, never client-set flags.
static class Milestones
{
    public static Task Mark(Store s, string kind, string target) => s.Run("""
        INSERT INTO player_milestones VALUES(@p,@a0,@a1,@now)
        ON DUPLICATE KEY UPDATE firstAt=firstAt
        """, kind, target);
    public static async Task Act(Store s, string id, string target)
    {
        await Mark(s, "interaction", target);
        if (id == "find-leash") await Mark(s, "inventory", "leash");
        if (id == "find-bowl") await Mark(s, "inventory", "bowl");
        if (id == "give-water") await Mark(s, "achievements", "milo-water");
    }
    public static async Task Talk(Store s, string dialogue)
    {
        string npc = dialogue.StartsWith("city:staff:") ? dialogue[11..] : dialogue[9..];
        await Mark(s, "npc", npc);
        if (!dialogue.StartsWith("city:staff:")) return;
        string district = npc.Split('-')[0];
        await Mark(s, "district", district);
        await Mark(s, "fast-travel", district);
    }
    public static async Task<object> Read(Store s, string path)
    {
        if (path == "pets")
        {
            var m = await Journey.Milo(s);
            return new[]{new{petId="milo",following=m.CurrentStage is >0 and <6,
                watered=m.CompletedActions.Contains("give-water"),lastActivityAt=m.UpdatedAt}};
        }
        if (path == "achievements") return await PlayerAwards.Read(s);
        if (path == "relationships") return await PlayerAwards.Relationships(s);
        if (path == "inventory") return await s.Rows("""
            SELECT targetId,targetId itemId,1 quantity,'owned' itemState,firstAt,firstAt acquiredAt,
                'milo' sourceQuest,NULL currentLocation
            FROM player_milestones WHERE player=@p AND kind='inventory' ORDER BY targetId
            """);
        if (path == "worlds/maple/progress") return await s.Rows("""
            SELECT kind,targetId,firstAt FROM player_milestones WHERE player=@p
            AND kind IN ('district','building','scene','interaction','npc') ORDER BY kind,targetId
            """);
        return await s.Rows("SELECT targetId,firstAt FROM player_milestones WHERE player=@p AND kind=@a0 ORDER BY targetId", path);
    }
}

static class PlayerAwards
{
    public static async Task<object> Read(Store s)
    {
        // Only protocol-verified facts are eligible. Imported guest saves do not create milestones.
        var facts = (await s.Rows("""
            SELECT COUNT(IF(kind='bookmark',1,NULL)) bookmarks,COUNT(IF(kind='district',1,NULL)) districts,
              COUNT(IF(kind='achievements' AND targetId='milo-water',1,NULL)) milo,
              COUNT(IF(kind='achievements' AND targetId='milo-water' AND
                    HOUR(DATE_ADD(firstAt,INTERVAL 7 HOUR)) BETWEEN 5 AND 11,1,NULL)) morning,
              (SELECT COUNT(DISTINCT vocabularyId) FROM vocabulary_progress WHERE player=@p AND status='mastered') mastered,
              (SELECT COUNT(DISTINCT sourceId) FROM reward_ledger WHERE player=@p AND sourceType='chart') charts,
              (SELECT COUNT(*) FROM player_quests WHERE player=@p AND questId<>'milo' AND
                    HOUR(DATE_ADD(completedAt,INTERVAL 7 HOUR)) BETWEEN 5 AND 11) morningQuests,
              (SELECT COALESCE(MAX(streak),0) FROM (SELECT COUNT(*) streak FROM
                 (SELECT TO_DAYS(periodKey)-ROW_NUMBER() OVER(ORDER BY periodKey) seq FROM player_quests
                  WHERE player=@p AND questId='daily' AND completedAt IS NOT NULL) daysWon GROUP BY seq) runs) dailyStreak
            FROM player_milestones WHERE player=@p
            """))[0];
        facts["morning"] = Convert.ToInt64(facts["morning"]) + Convert.ToInt64(facts["morningQuests"]);
        foreach (var rule in await s.Rows("SELECT * FROM achievement_definitions"))
        {
            if (facts.TryGetValue((string)rule["metric"]!, out var value) && Convert.ToInt64(value) >= Convert.ToInt64(rule["goal"]))
                await Milestones.Mark(s, "achievements", (string)rule["achievementId"]!);
        }
        return await s.Rows("""
            SELECT targetId,firstAt FROM player_milestones WHERE player=@p AND kind='achievements'
            ORDER BY targetId='milo-water' DESC,firstAt,targetId
            """);
    }

    public static async Task<object> Relationships(Store s)
    {
        var npcs = await s.Rows("""
            SELECT SUBSTRING(questionId,IF(questionId LIKE 'city:staff:%',12,10)) npcId,
              MIN(receivedAt) firstInteraction,MAX(receivedAt) lastInteraction,COUNT(*) completedDialogues,
              COUNT(DISTINCT DATE(DATE_ADD(receivedAt,INTERVAL 7 HOUR))) relationshipPoints,
              COUNT(DISTINCT YEARWEEK(DATE_ADD(receivedAt,INTERVAL 7 HOUR),3)) verifiedWeeks
            FROM learning_attempts WHERE player=@p AND eventType='CompleteDialogue' AND status LIKE 'correct-%'
            GROUP BY npcId ORDER BY npcId
            """);
        var rules = await s.Rows("""
            SELECT r.*,EXISTS(SELECT 1 FROM player_quests p WHERE p.player=@p AND p.questId=r.requiredQuest
                AND p.completedAt IS NOT NULL) met FROM npc_unlock_rules r ORDER BY r.requiredDays,r.dialogueId
            """);
        foreach (var npc in npcs)
        {
            var matches = rules.Where(x => Equals(x["npcId"], npc["npcId"])).ToList();
            var unlocked = matches.Where(x => Convert.ToInt64(x["requiredDays"]) <= Convert.ToInt64(npc["relationshipPoints"]) &&
                (x["requiredQuest"] == null || Convert.ToBoolean(x["met"])) && Registry.Data.Keys.ContainsKey((string)x["dialogueId"]!)).ToList();
            var id = (string)npc["npcId"]!;
            npc["unlockedDialogues"] = unlocked.Select(x => x["dialogueId"]).Append(id.Contains('-') ? "city:staff:" + id : "dialogue." + id).Distinct();
            npc["currentStoryline"] = unlocked.LastOrDefault()?["storyline"] ?? "introduction";
            npc["questDependencies"] = matches.Where(x => x["requiredQuest"] != null).Select(x => x["requiredQuest"]).Distinct();
        }
        return npcs;
    }
}
