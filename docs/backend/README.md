# Maple Street REST v1

Integration target for PRs #19 and #20. The preview stays local. Only sync live account data.
Use same-origin cookies. Existing /api/register, login, logout, password, me and save remain.
GET /api/v1/profile returns playerId, username and passwordRecoveryEnabled.
Partition the durable queue by playerId at capture. For every v1 mutation after authentication send
X-Maple-Player equal to that original ID and Content-Type application/json. Never change the binding on retry.
Guests keep /api/save. Do not import guest state implicitly. No email recovery.

## P0 examples (illustrative)
Paths below are relative to /api/v1. JSON uses camelCase, timestamps UTC.
GET /worlds/maple/state then PUT /worlds/maple/state with the returned saveVersion

    {"saveVersion":0,"worldVersion":1,"districtId":"maple","sceneId":"street","positionX":0,"positionY":0,"positionZ":7,"rotation":3.14159,"cameraYaw":0,"cameraPitch":0.31}

Response includes the authoritative position and incremented saveVersion. On 409 read currentVersion and reload.
Coalesce movement every 30 seconds while dirty and flush at transitions. Do not replay stale movement over another device.
Metres, Y up, radians, native journey X/Z. No geographic axis assumption.
GET /quests/milo resumes the next action. POST /quests/milo/actions

    {"eventId":"m1","actionId":"meet-milo","targetId":"milo"}

POST /learning/events or POST /learning/events/batch (array, 1–50). A saved item example

    {"eventId":"s1","eventType":"SaveVocabulary","vocabularyId":"vocab.moss","contentVersion":"1.0.0","schemaVersion":"1"}

A closed answer example

    {"eventId":"e1","eventType":"AnswerQuestion","attemptId":"a1","sessionId":"practice1","attemptNumber":1,"questionId":"question.sense.moss.pilot","vocabularyId":"vocab.moss","senseId":"sense.moss.pilot","hintLevel":0,"status":"correct-independently","answer":"moss","contentVersion":"1.0.0","schemaVersion":"1"}

Expected single response shape {"result":{"status":"correct-independently","xp":5}}.
Batch returns ordered {eventId,code,body} per entry. Reuse exact event and attempt IDs.
400 invalid input, 401 login required, 403 origin/profile, 409 ID reused with changed data or stale state,
413 oversized, 415 non JSON, 429 throttled. Retry transport errors, 429 and 5xx with exponential backoff and jitter.
Refresh session for 401, pause mismatched queues. Never retry a rejected payload under a fresh ID to obtain credit.
GET /vocabulary/progress?limit=50&cursor=0 returns items and nextCursor.
