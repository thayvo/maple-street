"""Run against an isolated local test database only."""
import json, secrets, urllib.request as http
from http.cookiejar import CookieJar
from urllib.error import HTTPError
from concurrent.futures import ThreadPoolExecutor

def client():
    opener=http.build_opener(http.HTTPCookieProcessor(CookieJar()))
    def call(path,data=None,status=200,**headers):
        body=None if data is None else json.dumps(data).encode()
        method="GET" if body is None else "PUT" if path.endswith(("/state","save","/profile")) else "POST"
        req=http.Request("http://127.0.0.1:8080/api/"+path,body,{"Content-Type":"application/json","X-Maple-Player":call.player,**headers},method=method)
        try: r=opener.open(req,timeout=30)
        except HTTPError as err: r=err
        with r:
            raw=r.read()
            assert r.status==status,(path,r.status,status,raw[:300])
            if raw:return json.loads(raw)
    call.player=""
    return call

def register(c):
    creds=dict(username="test_"+secrets.token_hex(5),password=secrets.token_urlsafe(16))
    c("register",creds)
    return creds

def event(id,kind="SaveVocabulary",**kw):
    return dict(eventId=id,eventType=kind,schemaVersion="1",contentVersion="1.0.0",**kw)

def race(fn):
    with ThreadPoolExecutor(2) as pool:return list(pool.map(lambda _:fn(),range(2)))

world="v1/worlds/maple/state"
quest="v1/quests/milo"
events="v1/learning/events"
batch=events+"/batch"
vocab="v1/vocabulary/progress"
keys=json.load(open("api/registry.json"))["keys"]

def run():
    a,b=client(),client()
    creds=register(a)
    a("save",dict(stage=0,words=["Moss","unknown"],completed=["unmapped"]),204)
    a.player=a("v1/profile")["playerId"]
    assert a(vocab)["items"][0]["vocabularyId"]=="vocab.moss"
    b("login",creds)
    b.player=b("v1/profile")["playerId"]
    w=a(world)
    assert w["saveVersion"]==0
    for _ in range(10):w=a(world,w)
    stale=b(world)
    w=a(world,w)
    assert b(world,stale,409)["currentVersion"]==11
    assert b(world)==w
    a(world,dict(w,positionX=999),400)
    a(quest+"/actions",dict(actionId="give-water",targetId="milo",eventId="bad"),409)
    steps="meet-milo find-leash walk-outside find-moss request-water introduce-milo return-home find-bowl give-water".split()
    for i,(action,target) in enumerate(zip(steps,"milo leash street 1 7 8 home 18 milo".split())):
        m=b(quest)
        assert m["currentActionId"]==action and m["currentStage"]==[0,0,1,1,2,3,4,5,5][i]
        cmd=dict(eventId="act"+str(i),actionId=action,targetId=target)
        if i in [2,6]:
            w=a(world,dict(w,positionZ=7 if i==2 else -1,sceneId=target))
            if i==6:assert b(world)["sceneId"]=="street"
        if i in (4,5):
            a(quest+"/actions",cmd,409)
            d="dialogue."+("mia" if i==4 else "sam")
            cmd["evidenceId"]=d
            a(events,event(d,"CompleteDialogue",attemptId=d,dialogueId=d,answers=[x[0] for x in keys[d]]))
        result=a(quest+"/actions",cmd)
        assert b(quest)==result==a(quest+"/actions",cmd)
    assert result["currentStage"]==6 and result["completedActions"]==steps
    e=event("save",vocabularyId="vocab.moss")
    assert race(lambda:a(events,e))[0]==b(events,e)
    a(events,dict(e,vocabularyId="vocab.lawn"),409)
    group=[e,e,event("bad",vocabularyId="vocab.no-such-id")]
    assert a(batch,group)==b(batch,group)
    assert [r["code"] for r in a(batch,group)]==[200,200,400]
    a(batch,[e]*51,400)
    assert [r["code"] for r in a(batch,[dict(e,xp=10000),e,None])]==[400,200,400]
    other=client()
    register(other)
    other.player=other("v1/profile")["playerId"]
    other(events,e,403,**{"X-Maple-Player":a.player})
    assert other(vocab)["items"]==[]
    assert a(events,event("answer-key","AnswerQuestion",questionId="question.sense.fridge.pilot",attemptId="ak",answer="refrigerator",hintLevel=5))["result"]["xp"]==0
    assert a("save")["completed"]==["unmapped"]
    print("PASS v1 legacy import, 10/11 CAS, Milo reload, stage 4 fallback, replay, isolation")
    return a,b

if __name__=="__main__":run()
