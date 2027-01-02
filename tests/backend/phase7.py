from integration import *
import math,sys
a,b=client(),client()
creds=register(a)
a.player=a("v1/profile")["playerId"]
b("login",creds)
b.player=a.player
manifest=a("v1/content/manifest")
assert manifest["registryVersion"]=="2"
for angle in [0,-1,2*math.pi,20*math.pi,26,-26]:
    w=a(world,dict(a(world),cameraYaw=angle,rotation=angle))
    assert 0<=w["cameraYaw"]<math.tau and abs(w["cameraYaw"]-angle%math.tau)<1e-10
    assert w["rotation"]==w["cameraYaw"]
for bad in ("NaN","Infinity","invalid",None):
    a(world,dict(w,cameraYaw=bad),400)
assert b(world)==w
examples=[]
def send(kind,xp,status,**kw):
    id="example"+str(len(examples))
    if kind not in ("SaveVocabulary","ViewMeaning"):kw["attemptId"]=id
    e=event(id,kind,**kw)
    response=a(events,e)
    assert response["result"]["status"]==status and response["result"]["xp"]==xp,(e,response)
    examples.append(dict(request=e,response=response))
    return e
m=dict(vocabularyId="vocab.moss")
send("ViewMeaning",0,"seen",**m)
send("SaveVocabulary",0,"saved",**m)
q=dict(questionId="question.sense.moss.pilot",hintLevel=0,**m)
wrong=send("AnswerQuestion",0,"incorrect",answer="moss!",**q)
assert a(events,wrong)==b(events,wrong)
retry="v1/reviews/immediate"
item=b(retry)["items"][0]
assert item["needsImmediateRetry"] and item["nextReviewAt"]>item["lastAttemptAt"]
assert a("v1/reviews/due")["items"]==[]
send("AnswerQuestion",5,"correct-independently",answer="moss",**q)
assert b(retry)["items"]==[]
assert a("v1/reviews/schedule")["items"][0]["lastIndependentSuccessAt"]
send("AnswerQuestion",0,"pending-evaluation",**q)
send("ViewHint",0,"retry-required",questionId="question.dialogue.mia.water",hintLevel=2,sessionId="s")
d=dict(dialogueId="dialogue.mia",answers=["Could I have some water for my dog?","No, thank you."])
send("CompleteDialogue",15,"correct-after-hint",sessionId="s",turnHintLevels=[0,0],**d)
send("CompleteDialogue",0,"correct-independently",dialogueId="dialogue.mia",answers=["Water, please!","No thank you."])
send("CompleteDialogue",15,"correct-independently",dialogueId="dialogue.sam",answers=["Yes, this is Milo.","I’m heading home."])
send("CompleteDialogue",0,"pending-evaluation",dialogueId="dialogue.mia",answers=["A drink for the puppy?","No thank you."])
send("ViewModel",0,"model-answer-viewed",questionId="dialogue.mia",sessionId="guided",hintLevel=5)
send("CompleteDialogue",0,"model-answer-viewed",sessionId="guided",**d)
assert examples[-1]["response"]["result"]["storyOnly"]
send("CompleteChart",25,"correct-independently",questionId="salary-by",answer="by")
for kind in ("CompleteSpeaking","CompleteWriting","CompleteListening","Dictation","Shadowing","CompleteReading"):
    send(kind,0,"open-response-practiced")
old=send("SaveVocabulary",0,"saved",vocabularyId="lawn",registryVersion="1")
assert a(events,old)==b(events,old)
a(events,dict(old,eventId="new",registryVersion="999"),409)
a(events,dict(wrong,kind="answer"),400)
a(events,dict(wrong,playerId="extra"),400)
if "--record" in sys.argv:
    json.dump(examples,open("docs/backend/event-examples.json","w"),indent=2,ensure_ascii=False)
else:assert examples==json.load(open("docs/backend/event-examples.json"))
print("PASS phase 7, exact API examples",len(examples))
