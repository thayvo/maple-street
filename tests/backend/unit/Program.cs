static void Assert(bool ok,string message){if(!ok)throw new Exception(message);}
foreach(var (kind,boundary) in new[]{("daily","2027-01-01T17:00:00Z"),("weekly","2027-01-03T17:00:00Z"),("monthly","2027-01-31T17:00:00Z")}){
    var instant=DateTimeOffset.Parse(boundary).UtcDateTime;
    Assert(Progress.Start(instant,kind)==instant,kind);
    Assert(Progress.Start(instant.AddTicks(-1),kind)<instant,kind);
    Assert(Progress.Start(instant.AddHours(1),kind)==instant,kind);
}
Assert(Registry.Resolve(" Pickup truck ")=="vocab.pickup-truck","legacy");
Assert(Registry.Exists("vocab.moss")&&!Registry.Exists("vocab.non-existent-id"),"catalog");
Assert(Registry.Data.Pilot.Union(Registry.Data.Original).Count()==5029,"cardinality");
Assert(Enum.GetNames<Objective>().Length==15,"objective count");
Console.WriteLine("PASS 13 checks: UTC+7 rollover, legacy IDs, catalog size and objective types");
