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
        if (path == "relationships") return await s.Rows("""
            SELECT SUBSTRING(sourceId,IF(sourceId LIKE 'city:staff:%',12,10)) npcId,
            COUNT(*) verifiedWeeks, MAX(createdAt) lastCreditedAt
            FROM reward_ledger WHERE player=@p AND sourceType='dialogue'
            GROUP BY npcId ORDER BY npcId
            """);
        if (path == "worlds/maple/progress") return await s.Rows("""
            SELECT kind,targetId,firstAt FROM player_milestones WHERE player=@p
            AND kind IN ('district','building','scene','interaction','npc') ORDER BY kind,targetId
            """);
        return await s.Rows("SELECT targetId,firstAt FROM player_milestones WHERE player=@p AND kind=@a0 ORDER BY targetId", path);
    }
}
