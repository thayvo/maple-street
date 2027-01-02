using static Store;

record Point(int WorldVersion, string DistrictId, string SceneId, double PositionX, double PositionY, double PositionZ, double Rotation);
record World(int WorldVersion, string DistrictId, string SceneId, double PositionX, double PositionY, double PositionZ, double Rotation,
 [property: System.Text.Json.Serialization.JsonRequired] long SaveVersion, double CameraYaw = 0, double CameraPitch = 0.31, string? ChunkId = null, string? CurrentBuildingId = null,
 string WorldId = "maple", Point? LastSafePosition = null, string? SpawnPointId = null, string? CompanionState = null, DateTime? LastPlayedAt = null)
{
    public Point Position() => new(WorldVersion, DistrictId, SceneId, PositionX, PositionY, PositionZ, Rotation);
}
[System.Text.Json.Serialization.JsonUnmappedMemberHandling(System.Text.Json.Serialization.JsonUnmappedMemberHandling.Disallow)]
record ActionInput(string EventId, string ActionId, string TargetId, string? EvidenceId = null);
record MiloState(int CurrentStage, string? CurrentActionId, string[] CompletedActions, DateTime StartedAt, DateTime UpdatedAt,
 DateTime? CompletedAt, DateTime? ClaimedAt, int QuestVersion = 1, string QuestId = "milo")
{
    public string Status => CompletedAt == null ? "Active" : "Completed";
}
static class Journey
{
    static readonly (int Stage, string Id, string Target)[] Steps = [
        (0,"meet-milo","milo"),(0,"find-leash","leash"),(1,"walk-outside","street"),(1,"find-moss","1"),
        (2,"request-water","7"),(3,"introduce-milo","8"),(4,"return-home","home"),
        (5,"find-bowl","18"),(5,"give-water","milo"),(6,"","")];
    static readonly (double X, double Z)[] Spawns = [(0, -1), (0, 5.4), (4, 9), (12.5, 9), (0, 7), (.65, 1.35), (.65, 1.35)];
    public static async Task Import(Store s)
    {
        if (await s.One("SELECT 1 FROM legacy_save_imports WHERE player=@p") != null) return;
        var raw = await s.One("SELECT state FROM saves WHERE player=@p") ?? "{}";
        var save = Parse<Save>(raw);
        int stage = save.Stage is >= 0 and <= 6 ? save.Stage : 0;
        await s.Run("INSERT INTO legacy_save_imports VALUES(@p,@a0,@now)", raw);
        await s.Run("""
            INSERT INTO player_quests VALUES(@p,'milo','once',1,@a0,JSON_ARRAY(),@now,@now,@a1,NULL)
            """, Array.FindIndex(Steps, x => x.Stage == stage), stage == 6 ? s.Now : null);
        var ids = (save.Words ?? []).OfType<string>().Select(Registry.Resolve).Where(Registry.Exists).Distinct().ToArray();
        if (ids.Length > 0) await s.Run("""
            INSERT INTO vocabulary_progress(player,vocabularyId,status,firstSeenAt,savedAt,updatedAt)
            SELECT @p,v,'saved',@now,@now,@now FROM JSON_TABLE(@a0,'$[*]' COLUMNS(v VARCHAR(128) PATH '$')) as wordsTable
            """, Json(ids));
    }

    public static async Task<MiloState> Milo(Store s)
    {
        var r = (await s.Rows("SELECT * FROM player_quests WHERE player=@p AND questId='milo'"))[0];
        var step = Steps[(int)r["stepIndex"]!];
        return new(step.Stage, step.Stage == 6 ? null : step.Id, Parse<string[]>(r["completedActions"]!.ToString()!),
            (DateTime)r["startedAt"]!, (DateTime)r["updatedAt"]!, (DateTime?)r["completedAt"], (DateTime?)r["claimedAt"]);
    }
    public static async Task<object> Act(Store s, ActionInput a) => await s.Once(a.EventId, a, async () =>
    {
        var m = await Milo(s);
        Check(m.CurrentActionId != null && a.ActionId == m.CurrentActionId, "unexpected action", 409);
        int i = Array.FindIndex(Steps, x => x.Id == a.ActionId);
        Check(a.TargetId == Steps[i].Target, "target");
        var world = await Current(s) ?? await Restore(s);
        Check(world.SceneId == (i is 0 or 1 or >= 6 ? "home" : "street"), "wrong scene", 409);
        if (i is 4 or 5)
        {
            var dialogue = i == 4 ? "dialogue.mia" : "dialogue.sam";
            Check(await s.One("""
                SELECT 1 FROM learning_attempts WHERE player=@p AND eventId=@a0 AND questionId=@a1
                AND eventType='CompleteDialogue' AND status LIKE 'correct-%'
                """, a.EvidenceId, dialogue) != null, "dialogue required", 409);
        }
        await s.Run("""
            UPDATE player_quests SET completedActions=JSON_ARRAY_APPEND(completedActions,'$',@a0),
            stepIndex=stepIndex+1,updatedAt=@now,completedAt=@a1 WHERE player=@p AND questId='milo'
            """, a.ActionId, i == 8 ? s.Now : null);
        await Milestones.Act(s, a.ActionId, a.TargetId);
        return await Milo(s);
    });
    static bool Inside(double x, double z) => Math.Abs(x) < 5 && z is > -11 and < 4;
    static bool ValidPoint(Point p) => p.WorldVersion == 1 && p.DistrictId == "maple" && p.PositionX is > -10 and < 22 &&
        p.PositionZ is > -13 and < 19 && Math.Abs(p.PositionY) < .5 && Math.Abs(p.Rotation) <= Math.Tau * 4 &&
        p.SceneId == (Inside(p.PositionX, p.PositionZ) ? "home" : "street");
    static World From(Point p, long version, string? spawn, DateTime? time) => new(1, "maple", p.SceneId, p.PositionX, p.PositionY,
        p.PositionZ, p.Rotation, version, p.Rotation, CurrentBuildingId: p.SceneId == "home" ? "home" : null,
        LastSafePosition: p, SpawnPointId: spawn, LastPlayedAt: time);
    static World Spawn(int stage, long v, DateTime? time)
    {
        var (x, z) = Spawns[stage];
        return From(new(1, "maple", Inside(x, z) ? "home" : "street", x, 0, z, stage == 4 ? Math.PI : stage >= 2 ? Math.PI / 2 : 0), v, "milo-" + stage, time);
    }
    static async Task<World?> Current(Store s) => await s.One("SELECT state FROM player_world_states WHERE player=@p AND worldId='maple'") is string raw ? Parse<World>(raw) : null;
    public static async Task<World> Restore(Store s)
    {
        var w = await Current(s);
        int stage = (await Milo(s)).CurrentStage;
        bool Safe(Point p) => ValidPoint(p) && (stage != 4 || p.SceneId == "street");
        if (w != null)
        {
            if (Safe(w.Position())) return w;
            // v0 is reserved for a same-grid compatibility fixture.
            if (w.WorldVersion == 0 && Safe(w.Position() with { WorldVersion = 1 })) return w with { WorldVersion = 1 };
            if (w.LastSafePosition is { } safe && Safe(safe)) return From(safe, w.SaveVersion, null, w.LastPlayedAt);
        }
        return Spawn(stage is >= 0 and <= 6 ? stage : 0, w?.SaveVersion ?? 0, w?.LastPlayedAt);
    }
    public static async Task<object> Move(Store s, World w)
    {
        long v = (await Current(s))?.SaveVersion ?? 0;
        if (v != w.SaveVersion) throw new Rejected(409, "stale save", v);
        Check(w.WorldId == "maple" && ValidPoint(w.Position()) && Math.Abs(w.CameraPitch) <= Math.PI / 2 &&
            Math.Abs(w.CameraYaw) <= Math.Tau * 4 && (w.ChunkId == null || Valid(w.ChunkId)), "position");
        var old = await Restore(s);
        var saved = w with
        {
            SaveVersion = v + 1,
            LastPlayedAt = s.Now,
            CurrentBuildingId = w.SceneId == "home" ? "home" : null,
            LastSafePosition = old.Position(),
            SpawnPointId = null,
            CompanionState = (await Milo(s)).CurrentStage switch { 0 => "home", 6 => "resting", _ => "following" }
        };
        await s.Run("""
            INSERT INTO player_world_states VALUES(@p,'maple',@a0,@a1)
            ON DUPLICATE KEY UPDATE state=@a0,saveVersion=@a1
            """, Json(saved), v + 1);
        await Milestones.Mark(s, "scene", saved.SceneId);
        if (saved.CurrentBuildingId != null) await Milestones.Mark(s, "building", saved.CurrentBuildingId);
        return saved;
    }
}
