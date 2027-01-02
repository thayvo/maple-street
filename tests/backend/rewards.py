from integration import *

a,b=run()
def answer(word,id,**kw):
    return event(id,"AnswerQuestion",attemptId=id,questionId="question.sense."+word+".pilot",
                 vocabularyId="vocab."+word,**kw)
q=answer("moss","attempt1",answer="moss",status="incorrect")
dupe=race(lambda:a(events,q))
assert dupe[0]==dupe[1] and dupe[0]["result"]["xp"]==5
a(events,dict(q,eventId="other"),409)
assert b(events,dict(q,eventId="third",attemptId="third"))["result"]["xp"]==0
assert a(events,answer("garden","wrong",answer="no",status="correct-independently"))["result"]["xp"]==0
assert a(events,answer("garden","pending",status="correct-independently"))["result"]["status"]=="pending-evaluation"
assert a(events,answer("lawn","hint",hintLevel=2,answer="lawn"))["result"]["xp"]==2
assert a(events,answer("fence","sample",hintLevel=5,answer="fence"))["result"]["xp"]==0
assert a(events,answer("flowerpot","three",answer="flowerpot"))["result"]["xp"]==5
for mode in ["Writing","Speaking"]:
    assert a(events,event(mode,"Complete"+mode,attemptId=mode,status="correct-independently"))["result"]["xp"]==0
assert len(a("v1/reviews/schedule")["items"])==4
assert a("v1/reviews/due")["items"]==[]
assert len(a("v1/learning/mistakes")["items"])==1
assert a("v1/learning/statistics")["incorrect"]==1
def claim(index,amount):
    row=a("v1/quests")[index]
    assert row["status"]=="Completed",row
    path="v1/quests/"+row["questId"]+"/claim"
    a(path,dict(periodKey="2001-01-01"),409)
    with ThreadPoolExecutor(2) as pool:
        results=list(pool.map(lambda c:c(path,dict(periodKey=row["periodKey"])),[a,b]))
    assert sorted(r["xp"] for r in results)==[0,amount],results
    assert a("v1/quests")[index]["status"]=="Claimed"
claim(1,30)
for i in range(8):
    npc=str(i)+"-0"
    d="city:staff:"+npc
    r=a(events,event(d,"CompleteDialogue",attemptId=d,npcId=npc,dialogueId=d,answers=[x[0] for x in keys[d]]))
    assert r["result"]["xp"]==15,r
claim(2,150)
for key in [k for k in keys if k.startswith("chart:")][:5]:
    r=a(events,event(key,"CompleteChart",attemptId=key,questionId=key[6:],answer=keys[key][0][0]))
    assert r["result"]["xp"]==25,r
claim(3,500)
user=a("v1/profile")["username"]
for period in ("daily","weekly","monthly","all"):
    row=next(r for r in a("v1/leaderboards?period="+period) if r["username"]==user)
    assert row==dict(username=user,xp=30+12+30+120+150+125+500),row
assert a("v1/auth/logout-others",{})["revoked"]==1
b("v1/profile",status=401)
a(events,q,403,Origin="https://untrusted.example")
print("PASS verified scores, duplicate attempts, hints, reviews, simultaneous claims, 4 boards, session revocation")
assert len(a("v1/inventory"))==2
assert len(a("v1/relationships"))==10
assert a("v1/pets")[0]["watered"]
assert a("v1/achievements")[0]["targetId"]=="milo-water"
assert len(a("v1/fast-travel"))==8
assert any(i["kind"]=="building" for i in a("v1/worlds/maple/progress"))
print("PASS unlocks, NPC relationships, pet, inventory, achievements, exploration")
g=client()
g("save")
g("save",dict(stage=6,words=["Moss","unlisted"],completed=["claimed"]),204)
register(g)
g.player=g("v1/profile")["playerId"]
assert g(vocab)["items"]==[]
preview=g("v1/guest-import/preview")
assert preview["recognized"]==1
req=dict(eventId="transfer",previewId=preview["previewId"],confirm=True)
g("v1/guest-import/confirm",dict(req,confirm=False),409)
for _ in range(2):assert g("v1/guest-import/confirm",req)["xp"]==0
assert len(g(vocab)["items"])==1 and g(quest)["currentStage"]==0
print("PASS explicit guest bookmark transfer, no quest or XP")
