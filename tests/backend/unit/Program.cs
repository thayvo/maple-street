static void Assert(bool ok,string message){if(!ok)throw new Exception(message);}
foreach(var (kind,boundary) in new[]{("daily","2027-01-01T17:00:00Z"),("weekly","2027-01-03T17:00:00Z"),("monthly","2027-01-31T17:00:00Z")}){
    var instant=DateTimeOffset.Parse(boundary).UtcDateTime;
    Assert(Progress.Start(instant,kind)==instant,kind);
    Assert(Progress.Start(instant.AddTicks(-1),kind)<instant,kind);
    Assert(Progress.Start(instant.AddHours(1),kind)==instant,kind);
}
Assert(Registry.Resolve(" Pickup truck ")=="vocab.pickup-truck","legacy");
Assert(Registry.Exists("vocab.moss")&&!Registry.Exists("vocab.non-existent-id"),"catalog");
Assert(Registry.Data.Pilot.Union(Registry.Data.Original).Count()==Registry.Data.Manifest.Words,"cardinality");
Assert(Enum.GetNames<Objective>().Length==15,"objective count");
Console.WriteLine("PASS 13 checks: UTC+7 rollover, legacy IDs, catalog size and objective types");
var data=Store.Parse<System.Text.Json.JsonElement>(File.ReadAllText("tests/backend/shared.json"));
foreach(var f in data.GetProperty("dialogue").EnumerateArray()){
    var id="dialogue."+f[0].GetString();
    var i=f[1].GetInt32();
    var result=Dialogue.Evaluate(Registry.Data.Turns[id][i].Intent,f[2].GetString()!,Registry.Data.Keys[id][i]);
    Assert(result==f[3].GetString(),f.ToString());
}
Card card=new(0,0,null,null,false,"seen");
foreach(var f in data.GetProperty("reviews").EnumerateArray()){
    var at=DateTime.UnixEpoch.AddMilliseconds(Math.Round(f[0].GetDouble()*86400000));
    card=Intervals.Next(card,at,f[1].GetString()!,f[2].GetInt32(),[1,3,7,14,30,60,90]);
    Assert(card.Level==f[3].GetInt32() && card.Due==at.AddDays(f[4].GetDouble()) &&
        card.Retry==f[5].GetBoolean() && card.Errors==f[6].GetInt32(),f.ToString());
}
Assert(Dialogue.Exact("3.14")!=Dialogue.Exact("314") && Dialogue.Exact("word!")!="word","strict");
Console.WriteLine("PASS shared .NET fixtures");
