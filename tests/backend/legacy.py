"""Pass a private fixture path across the baseline, upgrade and rollback processes."""
from integration import *
import sys, os
mode,path=sys.argv[1:]
if mode=="seed":
    with os.fdopen(os.open(path,os.O_WRONLY|os.O_CREAT|os.O_EXCL,0o600),"w") as f:
        accounts=[]
        for stage in range(7):
            c=client()
            accounts.append(register(c))
            c("save",dict(stage=stage,words=["Moss","not mapped"],completed=["city:staff:0-0","unknown"]),204)
        json.dump(accounts,f)
else:
    for i,creds in enumerate(json.load(open(path))):
        c=client()
        c("login",creds)
        assert c("save")==dict(stage=i,words=["Moss","not mapped"],completed=["city:staff:0-0","unknown"])
        if mode=="rollback":continue
        c.player=c("v1/profile")["playerId"]
        m=c(quest)
        assert m["currentStage"]==i and m["completedActions"]==[] and m["currentActionId"]==[
            "meet-milo","walk-outside","request-water","introduce-milo","return-home","find-bowl",None][i]
        w=c(world)
        assert w["sceneId"]==("street" if 1<=i<=4 else "home")
        if mode=="upgrade":
            c(world,w)
            c(events,event("new",vocabularyId="lawn"))
        else:assert w["saveVersion"]==1
        assert len(c(vocab)["items"])==2
        assert c("v1/leaderboards")==[]
print("PASS",mode,"all stages")
