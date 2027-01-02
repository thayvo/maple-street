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

[OpenAPI 3.0.3](openapi.yaml) mô tả những thao tác hiện hành. [Quy trình chạy, migration và kiểm thử](operations.md).
Giới hạn v1 là 256 KiB mỗi request. API cũ cho phép 3 MiB, 10.000 từ và 2.000 khóa nhiệm vụ.
Đăng nhập chỉ trả username. Gọi profile, state và Milo trước, tải các tab khác theo nhu cầu.
Các GET cá nhân dùng no-store. Danh mục đáp án được nạp một lần trong tiến trình.

### AI 1 · World và Milo

- Hệ tọa độ tham chiếu là PR #20 tại 13667b2. Giữ nguyên số X và Z. Giới hạn mở là -10 < X < 22, -13 < Z < 19 và |Y| < 0,5. Trong nhà khi |X| < 5 và -11 < Z < 4. Bản này chỉ nhận worldId và districtId bằng maple, sceneId bằng home hoặc street.
- Camera pitch trong ±π/2, yaw và rotation chuẩn hóa về [0, 2π). Backend quản lý vị trí an toàn trước đó, building, companion, spawn và thời gian. Không gửi đối tượng engine. Kiểm tra va chạm mesh ở client vì backend chưa có bản đồ collider. v0 chỉ là ca kiểm thử chuyển đổi cùng hệ trục. Three.js cũ không lưu tọa độ.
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

Dùng phiên bản nội dung 1.0.0 và schemaVersion chuỗi "1". Adapter PR #19 cần bổ sung eventType và giữ attemptId ổn định cho mỗi lượt. Mỗi lượt hint có ID khác lượt trả lời. ID không rỗng, tối đa 128 ký tự. occurredAt tùy chọn, tối đa 5 phút trong tương lai. Gửi sessionId mới cho lần luyện độc lập. Hint cao nhất trong cùng phiên có ID được giữ lại, kể cả các lượt trong hội thoại. Thiếu sessionId dùng chung nhóm rỗng trong 24 giờ. Không gửi playerId, XP, transcript hoặc audio.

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

- Chấm 100 câu điền từ pilot và đáp án thay thế theo PR #19 tại 0d10d7c. Ví dụ vocab.moss, sense.moss.pilot, question.sense.moss.pilot. Tên cũ được trim, viết thường, thay khoảng trắng bằng dấu gạch nối. Từ hoặc sense không có trong catalog bị từ chối. Câu chưa có key và thiếu từ chỉ ghi pending-evaluation. Đáp án tối đa 256 ký tự mỗi trường, tối đa 16 trường. Chỉ lưu metadata, kết quả và digest, không lưu nguyên văn câu trả lời.
- Tạo lại snapshot bằng Node 24 với node tools/backend-registry.mjs /absolute/path/to/reviewed-learning-checkout từ root. Kiểm tra diff, alias, số mục và version trước khi thay thế. Không chỉnh sửa nguồn IELTS.
- POST /learning/events/batch nhận mảng, mỗi mục có transaction riêng. HTTP 200 của batch vẫn có thể chứa code 400 hoặc 409. Giữ nguyên thứ tự, bỏ khỏi hàng đợi từng mục đã xác nhận. Gửi lại eventId cùng payload chuẩn hóa trả kết quả gốc, kể cả số XP cũ. Không cộng lại số XP này ở client. attemptId cũ với eventId mới trả 409. Cùng ID giữa hai người chơi được cô lập.
- GET /learning/attempts, /learning/mistakes, /vocabulary/progress, /reviews/due, /reviews/schedule dùng cursor số, limit 1–100. nextCursor null kết thúc. GET /learning/statistics trả attempts, correct, incorrect.
- Mốc ôn mặc định 1, 3, 7, 14, 30, 60, 90 ngày theo UTC. Biến môi trường Review__Days__0, Review__Days__1... và Review__Version cấu hình lịch. Chính sách tạm intervals-v1 chờ AI 2 xác nhận. Xem quy tắc intervals-v1 và luyện lại ngay ở phần dưới.

### XP, chu kỳ và phiên

GET /quests trả Milo và ba kỳ hiện hành. POST /quests/daily/claim với {"periodKey":"2027-01-02"} lấy từ GET. Kết quả ví dụ rút gọn {"questId":"daily","status":"Claimed","xp":30}. Retry sau khi đã nhận trả xp bằng 0. Kỳ sai hoặc thiếu mục tiêu trả 409. Weekly bắt đầu thứ Hai, monthly bắt đầu ngày 1, tất cả lúc 00:00 Asia/Ho_Chi_Minh. Sự kiện offline tính vào kỳ server nhận thành công lần đầu. occurredAt chỉ dùng làm lịch sử. Không mở lại kỳ cũ.
Mục tiêu mặc định là 3 từ khác nhau, 5 nhân viên khác nhau, 8 khu vực và 5 mục biểu đồ. Điểm 30, 150, 500. Một câu tối đa một lần mỗi ngày, một hội thoại mỗi tuần và một mục biểu đồ mỗi tháng. Điểm ôn đúng thay thế điểm trả lời thường.
Biến cấu hình XP__Independent, XP__Assisted, XP__Review, XP__Dialogue, XP__Chart, XP__daily, XP__weekly, XP__monthly.
GET /leaderboards?period=weekly&limit=50&offset=0 chỉ trả username và xp, hỗ trợ daily, weekly, monthly, all. /api/leaderboard cũ vẫn tính số bookmark.

POST /auth/register và /auth/login dùng username và password. POST /auth/password dùng currentPassword, newPassword. POST /auth/logout và /auth/logout-others gửi {}. Các alias xác thực cũ trừ logout-others không yêu cầu X-Maple-Player. GET /auth/me trả username hoặc null. Cookie HttpOnly SameSite Strict, session 14 ngày. Dùng HTTPS và cùng origin. Thay mật khẩu thu hồi phiên khác. Chưa hỗ trợ khôi phục qua email. Giới hạn thông tin xác thực 24 request/IP/phút, sự kiện 300 request/tài khoản/phút.

## Phase 7 · hợp đồng adapter chính thức

[20 cặp request và response ghi từ API thử nghiệm](event-examples.json) · [Fixtures chung](../../tests/backend/shared.json).
Gửi POST /api/v1/learning/events hoặc mảng cùng cấu trúc tại /batch. AI 1 loại bỏ kind khi chuyển đổi. Trường lạ kể cả kind bị từ chối. Không truyền cả object nội bộ lên API. Tạo eventId và attemptId mới cho mỗi hành động, giữ nguyên cả hai khi retry. Schema và phiên bản nội dung là chuỗi.

| Hành động nội bộ | eventType | Bằng chứng |
|---|---|---|
| Xem, lưu | ViewMeaning, SaveVocabulary | vocabularyId, không XP |
| hint mức 1–4 | ViewHint | questionId, hintLevel, sessionId |
| hint mức 5 hoặc xem mẫu | ViewModel | questionId, hintLevel 5, sessionId |
| answer câu đóng | AnswerQuestion hoặc Review | questionId, answer, hintLevel, sessionId |
| answer từng lượt | AnswerQuestion | questionId của lượt, cùng sessionId, không cấp XP từng lượt |
| Hội thoại xong | CompleteDialogue | dialogueId, answers đúng thứ tự, turnHintLevels cùng chiều dài nếu có, sessionId |
| Biểu đồ | CompleteChart | questionId của charts.js và answer |
| Luyện mở | CompleteSpeaking, CompleteWriting, CompleteReading, CompleteListening, Dictation, Shadowing | attemptId, không cần câu trả lời hoặc audio, không XP |

Trừ xem và lưu, mỗi dòng cần attemptId. Giữ sessionId từ hint đầu đến khi hoàn thành. Server dùng mức cao nhất đã lưu trên từng questionId của dialogue và các mức do adapter gửi. Hội thoại đúng sau gợi ý vẫn theo biểu giá hội thoại 15 XP một lần mỗi tuần. Không cộng thêm XP độc lập. Thiếu bằng chứng hoặc diễn đạt chưa chắc chắn trả pending-evaluation, 0 XP. Phủ định rõ hoặc sai yêu cầu trả retry-required. Chọn rephrase để thử lượt mới hoặc supported-phrase để gửi ViewModel với questionId bằng dialogueId. Hiển thị supportedPhrases rồi nộp câu đúng cùng sessionId và mức 5. Khi storyOnly=true, dùng eventId làm evidenceId cho Milo, không XP. Dictation hiện chỉ ghi luyện tập. Các câu điền từ và dữ liệu số giữ nguyên dấu câu.

AI 1 gửi rotation và cameraYaw hữu hạn theo radian. Server lưu [0,2π), 26 thành 0.8672587713, -26 thành 5.4159265359. Pitch giới hạn ±π/2. Nếu lưu camera thất bại, tiếp tục gửi learning events độc lập.

GET /reviews/immediate dùng cursor riêng, chỉ trả lỗi chưa sửa. GET /reviews/due dùng nextReviewAt. Sai đặt needsImmediateRetry ngay, giảm mức về 0 và đặt lịch dài hạn sau 1 ngày. Đúng độc lập xóa lỗi, tăng mức khi đến hạn hoặc đang cần ôn, tối đa một lần trong ngày trượt 24 giờ. Chỉ số khoảng ôn bằng mức trừ 1 và trừ thêm một bậc mỗi hai lỗi, tối đa hai bậc phạt. Đúng có gợi ý đặt lại chuỗi và hẹn sau 1/(1+hintLevel) ngày. Mẫu không tăng mastery. lastIndependentSuccessAt lưu lần đúng độc lập gần nhất. Ngày ôn dài hạn tách khỏi due tức thời của ReviewEngine tại 0d10d7c. Fixtures kiểm tra quy đổi hai đồng hồ này, không khẳng định mọi hành vi ngoài fixture đã đồng nhất.

GET /content/manifest công khai metadata. Phiên bản 1 và 2 của registry cùng bộ ID và contentVersion 1.0.0. Replay cũ không có registryVersion vẫn được nhận. Phiên bản lạ trả 409 content update required. Giữ nguyên hàng đợi, lấy manifest, chờ ánh xạ đã duyệt, không tự đổi nhãn dữ liệu. Event đã xử lý trả biên nhận trước kiểm tra phiên bản. Khi nâng cấp, pin commit AI 2 trong tools/backend-content.json và CI, đặt generatedAt cố định cho lần phát hành, kiểm tra diff ID và fixtures, cập nhật compatibleRegistries chỉ khi tương thích. Dùng node tools/backend-registry.mjs /absolute/checkout --check để kiểm tra drift. CI so sánh toàn bộ snapshot, không yêu cầu số lượng mục cố định.

## Phase 8 · Hồ sơ và khởi động

- Sau đăng nhập, gọi GET /bootstrap để lấy profile, world, saveVersion, milo, daily, weekly, monthly, reviewDueCount, immediateRetryCount, lastSyncAt và phiên bản nội dung. lastSyncAt là lần đồng bộ gần nhất đã ghi nhận ở server. Tải danh sách thẻ và lịch sử theo trang riêng. HTTP 401 khi hết phiên hoặc chưa đăng nhập. Dừng queue tài khoản cũ, cho đăng nhập lại hoặc chủ động vào guest qua /api/save.
- GET /profile trả hồ sơ riêng, gồm settings và version bên trong settings. PUT /profile gửi nguyên settings và X-Maple-Player, giữ version hiện tại. Ví dụ {"version":0,"displayName":"An","avatarRef":"oak","preferredLanguage":"vi","preferredDifficulty":"practice","audioVolume":70,"muted":false,"reducedMotion":true,"highContrast":false,"captions":true}. Trả settings mới, 409 nếu version cũ. Không dùng version hồ sơ thay cho saveVersion vị trí. Ngôn ngữ vi hoặc en. Độ khó beginner, practice hoặc challenge. Avatar là ID tài nguyên, không phải URL.
- Level game từ 1 đến 50, mặc định mỗi 100 XP tăng một bậc. Game__XpPerLevel và Game__Titles__0 đến Game__Titles__5 cho phép đổi ngưỡng XP và sáu danh hiệu theo nhóm 1–5, 6–10, 11–20, 21–30, 31–40, 41–50. Level tối đa có nextLevelRequirement bằng 0. Không dùng làm điểm ngoại ngữ. Streak là chuỗi ngày học liên tiếp kết thúc hôm nay hoặc hôm qua, theo UTC+7.
- GET /learning/analytics?from=2027-01-01&to=2027-01-02&period=day trả lịch sử của chính tài khoản. Hai đầu mút đều tính theo ngày Việt Nam. Có thể nhóm theo day, week ISO, month. Mặc định 30 ngày, tối đa 366 ngày. Tỷ lệ đúng chia theo số lượt có kết quả đúng hoặc sai đã xác minh. Chủ đề yếu có nhiều câu sai nhất trong dữ liệu pilot ánh xạ được. current là tổng hiện tại, không phải lịch sử. studySeconds và grammarErrors là null khi thiếu bằng chứng. Không gửi thông tin cá nhân lên leaderboard.
- GET /achievements áp dụng achievement_definitions mỗi khi đọc. Khóa (player,kind,targetId) giữ nguyên thời điểm mở đầu tiên. Thành tích không tạo thêm XP. first-steps cần bước give-water thật, word-collector đếm 100 bookmark qua sự kiện SaveVocabulary, memory-builder cần 100 từ mastered, early-bird tính hoàn thành trong 05:00–11:59, perfect-week cần 7 daily liên tiếp, city-explorer cần 12 khu, chart-analyst cần 50 câu biểu đồ khác nhau. Không suy đoán từ import. Hai tiêu chí gọi món và môi trường chờ nguồn dữ liệu xác minh. Không cấp nếu thiếu.
- GET /inventory trả các vật phẩm nhiệm vụ đã xác minh, hiện gồm dây và bát của Milo, mỗi món số lượng 1. GET /relationships tính điểm bằng số ngày tương tác có hội thoại đúng, kèm số lượt, lần đầu và gần nhất. npc_unlock_rules khai báo npcId, dialogueId, requiredDays, requiredQuest và storyline. Chỉ mở ID hội thoại có trong registry và đủ điều kiện. Bảng mặc định trống, chờ ID nội dung AI 2 duyệt. Không tự thêm hội thoại hoặc vật phẩm.

## Phase 9 · Audio

GET /audio/voice.moss trả metadata công khai và URL theo phiên bản. duration tính bằng giây, checksum là SHA-256 của file. Có thể null ở accent, speakerId, sentenceId, dialogueId khi nguồn chưa xác nhận. availability là local khi wwwroot có file, missing khi API chạy riêng không có file, cdn-configured khi đặt Audio__BaseUrl bằng một tiền tố HTTPS công khai. Cấu hình CDN không chứng minh file từ xa đã khả dụng. Client nên xử lý 404 và phát lại từ cache theo assetVersion. Có thể dùng hostname công khai của R2 sau này. Không lưu âm thanh trong SQL và không cần khóa trả phí.

Chạy python3 tools/backend-audio.py --check kiểm tra checksum. Khi người phụ trách thay tệp voice, chạy python3 tools/backend-audio.py với ffprobe rồi review metadata trước khi commit. Công cụ chỉ đọc tệp hiện có.
