from integration import *
import time
a,b=client(),client()
boot="v1/bootstrap"
a(boot,status=401)
register(a)
p=a(boot)
a.player=p["profile"]["playerId"]
assert p["profile"]["level"]==1 and p["milo"]["currentActionId"]=="meet-milo"
assert len(json.dumps(p))<5000 and p["immediateRetryCount"]==0
settings=dict(p["profile"]["settings"],displayName="Người học",avatarRef="oak",audioVolume=40,highContrast=True)
update="v1/profile"
a(update,dict(settings,level=42),400)
a(update,dict(settings,avatarRef="../bad"),400)
changed=a(update,settings)
a(update,settings,409)
assert a(boot)["profile"]["settings"]==changed
for word in ["moss","lawn"]:
    e=event(word,"AnswerQuestion",attemptId=word,questionId="question.sense."+word+".pilot",answer="moss")
    a(events,e)
for i in range(2):
    a(events,event("dia"+str(i),"CompleteDialogue",attemptId="dia"+str(i),dialogueId="dialogue.mia",answers=["Water, please!","No thank you."]))
npc=a("v1/relationships")[0]
assert npc["completedDialogues"]==2 and npc["relationshipPoints"]==1 and "dialogue.mia" in npc["unlockedDialogues"]
a(boot)
for period in ["day","week","month"]:
    stats=a("v1/learning/analytics?period="+period)
    assert stats["weakestTopic"]["mistakes"]==1 and stats["attempts"]==4 and stats["current"]["words"]["learned"]==1,stats
a("v1/learning/analytics?from=2025-01-03&to=2025-01-01",status=400)
assert a("v1/learning/analytics?from=2025-01-01&to=2025-01-02")["attempts"]==0
assert a("v1/achievements")==[]
words=json.load(open("api/registry.json"))["original"][:100]
for i in (0,50):
    assert all(x["code"]==200 for x in a(batch,[event("save"+w,vocabularyId="vocab."+w) for w in words[i:i+50]]))
awards=race(lambda:a("v1/achievements"))
assert awards[0]==awards[1] and [x["targetId"] for x in awards[0]]==["word-collector"]
p=a(boot)
assert p["profile"]["totalXp"]==20 and p["immediateRetryCount"]==1 and p["profile"]["learningStreak"]==1
register(b)
assert b(boot)["profile"]["totalXp"]==0 and b("v1/achievements")==[]
print("PASS profile, bootstrap, analytics, streak, isolated achievement and NPC history")
