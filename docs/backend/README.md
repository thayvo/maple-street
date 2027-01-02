# Maple Street REST v1

Integration target for PRs #19 and #20. The preview stays local. Only sync live account data.
Use same-origin cookies. Existing /api/register, login, logout, password, me and save remain.
GET /api/v1/profile returns playerId, username and passwordRecoveryEnabled.
Partition the durable queue by playerId at capture. For every progress mutation after authentication send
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

## Bàn giao cho nhóm tích hợp

[OpenAPI 3.0.3](openapi.yaml) mô tả 30 thao tác. [Quy trình chạy, migration và kiểm thử](operations.md).
Giới hạn v1 là 256 KiB mỗi request. API cũ cho phép 3 MiB, 10.000 từ và 2.000 khóa nhiệm vụ.
Đăng nhập chỉ trả username. Gọi profile, state và Milo trước, tải các tab khác theo nhu cầu.
Các GET cá nhân dùng no-store. Danh mục đáp án được nạp một lần trong tiến trình.

### AI 1 · World và Milo

- Hệ tọa độ tham chiếu là PR #20 tại 13667b2. Giữ nguyên số X và Z. Giới hạn mở là -10 < X < 22, -13 < Z < 19 và |Y| < 0,5. Trong nhà khi |X| < 5 và -11 < Z < 4. Bản này chỉ nhận worldId và districtId bằng maple, sceneId bằng home hoặc street.
- Camera pitch trong ±π/2, yaw và rotation trong ±8π. Backend quản lý vị trí an toàn trước đó, building, companion, spawn và thời gian. Không gửi đối tượng engine. Kiểm tra va chạm mesh ở client vì backend chưa có bản đồ collider. v0 chỉ là ca kiểm thử chuyển đổi cùng hệ trục. Three.js cũ không lưu tọa độ.
- Stage 4 ưu tiên vị trí ngoài phố. Nếu cần hãy spawn tại (0,0,7) quay π. Khi qua cửa hãy PUT vị trí trong nhà rồi gửi return-home trước khi reload. Nếu bị ngắt giữa hai thao tác, GET ưu tiên ngoài phố để còn đường hoàn thành. Không gửi lại saveVersion cũ sau 409.
- Đọc objectives từ GET /quests/milo. Thứ tự được khai báo trong [milo.json](../../api/milo.json). Gửi ID dạng chuỗi. Mỗi hành động cần eventId riêng. Cùng payload dùng lại ID khi mất response. Ví dụ phản hồi rút gọn sau meet-milo là {"currentStage":0,"currentActionId":"find-leash","completedActions":["meet-milo"]}. LegacyUnknown nghĩa là chưa có bằng chứng cho bước con trong save cũ.

| Stage | ActionId và targetId theo thứ tự | Scene | Bằng chứng bổ sung |
|---|---|---|---|
| 0 | meet-milo → milo, find-leash → leash | home | |
| 1 | walk-outside → street, find-moss → 1 | street | |
| 2 | request-water → 7 | street | evidenceId từ dialogue.mia |
| 3 | introduce-milo → 8 | street | evidenceId từ dialogue.sam |
| 4 | return-home → home | home | PUT khi qua cửa |
| 5 | find-bowl → 18, give-water → milo | home | |
| 6 | Completed | | Không gửi trường Completed |

- GET /inventory, /pets, /relationships, /achievements, /fast-travel và /worlds/maple/progress chỉ trả dữ liệu suy ra từ hành động đã ghi nhận. Quan hệ đếm số tuần được ghi nhận hội thoại, fast travel trả ID khu vực đã mở. Chưa có lệnh dịch chuyển. Không cộng lại thành tích cho hành động cũ chưa xác minh.
- Sau khi tài khoản đăng nhập, GET /guest-import/preview chỉ đọc save của cookie khách trên cùng trình duyệt. Hiển thị recognized và total trước khi người dùng xác nhận. POST /guest-import/confirm với {"eventId":"import1","previewId":"<giá trị vừa trả>","confirm":true}. Sao chép bookmark hợp lệ chưa lưu, giữ nguyên guest và mục chưa ánh xạ. Không chuyển XP, nhiệm vụ hoặc lịch ôn. Không tự đọc localStorage hoặc preview của PR #20.

### AI 2 · Bằng chứng học tập

Dùng phiên bản nội dung 1.0.0 và schemaVersion chuỗi "1". Adapter PR #19 cần bổ sung eventType và giữ attemptId ổn định cho mỗi lượt. Mỗi lượt hint có ID khác lượt trả lời. ID không rỗng, tối đa 128 ký tự. occurredAt tùy chọn, tối đa 5 phút trong tương lai. Gửi sessionId mới cho lần luyện độc lập. Hint cao nhất cùng câu và phiên trong 24 giờ được giữ lại. Thiếu sessionId dùng chung nhóm rỗng. Không gửi playerId, XP, transcript hoặc audio.

| eventType | Dữ liệu cần có | Phản hồi và điểm mặc định |
|---|---|---|
| SaveVocabulary, ViewMeaning | vocabularyId, senseId tùy chọn | saved hoặc seen, 0 |
| AnswerQuestion, Review | attemptId, questionId, answer để chấm | Đúng độc lập 5, gợi ý 2, ôn đến hạn 8 |
| ViewHint, ViewModel | attemptId, questionId, hintLevel 1–5 cho ViewHint | 0, mức 5 là xem mẫu |
| CompleteDialogue | attemptId, dialogueId, answers theo đúng thứ tự | 15 nếu đúng toàn bộ |
| CompleteChart | attemptId, questionId từ charts.js, answer | 25 cho một mục biểu đồ đúng |
| CompleteSpeaking, CompleteWriting, CompleteReading, CompleteListening | attemptId | open-response-practiced, 0 |

Ví dụ lời thoại đã đóng, POST /learning/events

    {"eventId":"dia1","attemptId":"a19","schemaVersion":"1","contentVersion":"1.0.0","eventType":"CompleteDialogue","dialogueId":"dialogue.mia","answers":["Could I have some water for my dog?","No thank you."]}

Ví dụ phản hồi khi đủ bằng chứng và chưa được cấp XP trong tuần

    {"result":{"status":"correct-independently","xp":15}}

Dùng dia1 làm evidenceId cho request-water. Với nhân viên, dùng dialogueId city:staff:0-0 và npcId 0-0, answers theo trường của city.js.
Một hội thoại nhân viên đúng là một nhiệm vụ khu vực. Monthly đếm 5 questionId biểu đồ khác nhau vì charts.js hiện chỉ có 4 nhóm biểu đồ.
Đây là quy ước tích hợp cần PM và AI 2 xác nhận.

- Chấm 100 câu điền từ pilot và đáp án thay thế theo PR #19 tại 361c31a. Ví dụ vocab.moss, sense.moss.pilot, question.sense.moss.pilot. Tên cũ được trim, viết thường, thay khoảng trắng bằng dấu gạch nối. Từ hoặc sense không có trong catalog bị từ chối. Câu chưa có key và thiếu từ chỉ ghi pending-evaluation. Đáp án tối đa 256 ký tự mỗi trường, tối đa 16 trường. Chỉ lưu metadata, kết quả và digest, không lưu nguyên văn câu trả lời.
- Tạo lại snapshot bằng Node 24 với node tools/backend-registry.mjs /absolute/path/to/reviewed-learning-checkout từ root. Kiểm tra diff, alias, số mục và version trước khi thay thế. Không chỉnh sửa nguồn IELTS.
- POST /learning/events/batch nhận mảng, mỗi mục có transaction riêng. HTTP 200 của batch vẫn có thể chứa code 400 hoặc 409. Giữ nguyên thứ tự, bỏ khỏi hàng đợi từng mục đã xác nhận. Gửi lại eventId cùng payload chuẩn hóa trả kết quả gốc, kể cả số XP cũ. Không cộng lại số XP này ở client. attemptId cũ với eventId mới trả 409. Cùng ID giữa hai người chơi được cô lập.
- GET /learning/attempts, /learning/mistakes, /vocabulary/progress, /reviews/due, /reviews/schedule dùng cursor số, limit 1–100. nextCursor null kết thúc. GET /learning/statistics trả attempts, correct, incorrect.
- Mốc ôn mặc định 1, 3, 7, 14, 30, 60, 90 ngày theo UTC. Biến môi trường Review__Days__0, Review__Days__1... và Review__Version cấu hình lịch. Chính sách tạm intervals-v1 chờ AI 2 xác nhận. Đúng độc lập lần đầu hoặc đến hạn tăng một mức. Đúng sớm giữ ngày cũ, có gợi ý không tăng mức, sai trở về 0 và hẹn mốc đầu. Không tự gán Mastered.

### XP, chu kỳ và phiên

GET /quests trả Milo và ba kỳ hiện hành. POST /quests/daily/claim với {"periodKey":"2027-01-02"} lấy từ GET. Kết quả ví dụ rút gọn {"questId":"daily","status":"Claimed","xp":30}. Retry sau khi đã nhận trả xp bằng 0. Kỳ sai hoặc thiếu mục tiêu trả 409. Weekly bắt đầu thứ Hai, monthly bắt đầu ngày 1, tất cả lúc 00:00 Asia/Ho_Chi_Minh. Sự kiện offline tính vào kỳ server nhận thành công lần đầu. occurredAt chỉ dùng làm lịch sử. Không mở lại kỳ cũ.
Mục tiêu mặc định là 3 từ khác nhau, 5 nhân viên khác nhau, 8 khu vực và 5 mục biểu đồ. Điểm 30, 150, 500. Một câu tối đa một lần mỗi ngày, một hội thoại mỗi tuần và một mục biểu đồ mỗi tháng. Điểm ôn đúng thay thế điểm trả lời thường.
Biến cấu hình XP__Independent, XP__Assisted, XP__Review, XP__Dialogue, XP__Chart, XP__daily, XP__weekly, XP__monthly.
GET /leaderboards?period=weekly&limit=50&offset=0 chỉ trả username và xp, hỗ trợ daily, weekly, monthly, all. /api/leaderboard cũ vẫn tính số bookmark.

POST /auth/register và /auth/login dùng username và password. POST /auth/password dùng currentPassword, newPassword. POST /auth/logout và /auth/logout-others gửi {}. Các alias xác thực cũ trừ logout-others không yêu cầu X-Maple-Player. GET /auth/me trả username hoặc null. Cookie HttpOnly SameSite Strict, session 14 ngày. Dùng HTTPS và cùng origin. Thay mật khẩu thu hồi phiên khác. Chưa hỗ trợ khôi phục qua email. Giới hạn thông tin xác thực 24 request/IP/phút, sự kiện 300 request/tài khoản/phút.
