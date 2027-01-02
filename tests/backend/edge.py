"""Requires the same disposable MySQL as migration.sh, address supplied explicitly."""
from integration import *
import os, subprocess,re

c=client()
register(c)
p=c.player=c("v1/profile")["playerId"]
assert re.fullmatch("[A-F0-9]{64}",p)
def sql(statement):
    db=os.environ["MAPLE_TEST_DATABASE"]
    assert db.startswith("maple_test_") and re.fullmatch("[a-z0-9_]+",db)
    subprocess.run(["mysql","-h127.0.0.1","-P"+os.getenv("MYSQL_TEST_PORT","3306"),"-u"+os.getenv("MYSQL_TEST_USER","root"),db,"-e",statement.replace("@player","'"+p+"'")],check=True)
sql("INSERT INTO vocabulary_progress(player,vocabularyId,senseId,firstSeenAt,updatedAt,nextReviewAt,masteryLevel) VALUES(@player,'vocab.moss','sense.moss.pilot',UTC_TIMESTAMP(),UTC_TIMESTAMP(),UTC_TIMESTAMP()-INTERVAL 1 DAY,1)")
assert len(c("v1/reviews/due")["items"])==1
e=event("review","Review",attemptId="review",questionId="question.sense.moss.pilot",vocabularyId="moss",answer="moss",occurredAt="2025-01-01T12:00:00Z")
assert c(events,e)["result"]["xp"]==8
assert c("v1/quests")[1]["counts"]["word"]==1
assert c("v1/reviews/due")["items"]==[]
item=c(vocab)["items"][0]
assert item["masteryLevel"]==2 and item["algorithmVersion"]=="intervals-v1"
w=c(world,c(world))
w=c(world,dict(w,positionZ=7,sceneId="street"))
sql("""UPDATE player_world_states SET state=JSON_SET(state,'$.worldVersion',0) WHERE player=@player""")
assert c(world)["worldVersion"]==1 and c(world)["positionZ"]==7
sql("""UPDATE player_world_states SET state=JSON_SET(state,'$.positionX',999) WHERE player=@player""")
assert c(world)["positionZ"]==-1
sql("""UPDATE player_world_states SET state=JSON_REMOVE(state,'$.lastSafePosition') WHERE player=@player""")
assert c(world)["spawnPointId"]=="milo-0" and c(vocab)["items"]==[item]
sql("UPDATE account_sessions SET expires_at=UTC_TIMESTAMP()-INTERVAL 1 MINUTE WHERE player=@player")
c("v1/profile",status=401)
print("PASS due 8 XP, server receipt period, conversion and fallbacks, expired session")
