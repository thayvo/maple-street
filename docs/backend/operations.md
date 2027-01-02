# Maple Street · vận hành backend

[Contract](README.md) · [OpenAPI](openapi.yaml) · [Draft PR #21](https://github.com/thayvo/maple-street/pull/21)

## Chạy thử riêng

Các bước dưới đây dùng máy thử không có dữ liệu thật. Dùng shell Bash tại root và cổng 8080 riêng. Không chạy các script tạo tài khoản trên production. Không in biến kết nối hay nội dung cấu hình đầy đủ ra log.

### Docker Compose

```bash
export COMPOSE_PROJECT_NAME="maplecheck$(date +%s)"
export MAPLE_PASSWORD="$(openssl rand -hex 24)"
docker compose config -q
docker compose up -d --build --wait
curl -fsS --retry 20 --retry-delay 2 --retry-all-errors http://127.0.0.1:8080/api/me
sh smoke.sh
sh account-smoke.sh
python3 tests/backend/rewards.py
docker compose down
```

Lưu tên project và mật khẩu thử nghiệm trong kho bí mật nếu cần dùng lại volume. Dockerfile và compose.yaml giữ nguyên. Giao diện ở root là bản Three.js cũ, PR này chỉ bổ sung backend.

### Local

Cần .NET 10 SDK, MySQL 8.4, Python 3, curl và Bash. Cấp cho tài khoản thử nghiệm quyền DDL và DML trên một schema mới. Đặt ConnectionStrings__Maple qua secret store của máy thử theo [RUNBOOK](../../RUNBOOK.md). Dùng Database riêng và kiểm tra đúng host trước khi khởi động.

```bash
dotnet build api
dotnet run --project tests/backend/unit
ASPNETCORE_URLS=http://127.0.0.1:8080 dotnet run --project api --no-launch-profile
```

Mở terminal thứ hai chạy ba lệnh kiểm thử như Compose. rewards.py gọi cả integration.py. Test 10.000 ID dùng sh tests/backend/fixture.sh tạo bản build tạm chỉ có dữ liệu mẫu bổ sung. Dừng API thường, khởi chạy DLL in ở dòng cuối bằng dotnet với database thử riêng trên cổng HTTP 8080 rồi chạy python3 tests/backend/volume.py. Không phát hành DLL này.

### Database

Các đường nối dưới đây biểu diễn quan hệ logic. Giữ nguyên FK phiên đăng nhập. saves còn có khóa guest độc lập. Các bảng v1 dùng player lấy từ claim, không nhận player từ JSON.

```mermaid
erDiagram
  accounts ||--o{ account_sessions : authenticates
  accounts ||--o| saves : legacy
  accounts ||--o| legacy_save_imports : snapshots
  accounts ||--o{ player_world_states : positions
  accounts ||--o{ player_milestones : unlocks
  accounts ||--o{ vocabulary_progress : reviews
  accounts ||--o{ learning_events : receipts
  learning_events ||--o| learning_attempts : verifies
  learning_attempts ||--|| learning_context : metadata
  accounts ||--o{ player_quests : cycles
  quest_definitions ||--o{ player_quests : recurring
  player_quests ||--o{ player_quest_objectives : targets
  accounts ||--o{ reward_ledger : credits
```

| Migration | Nội dung |
|---|---|
| [001](../../api/Migrations/001.sql) | Snapshot cũ, vị trí, tiến độ nhiệm vụ, biên nhận sự kiện, lượt làm bài, từ và lịch ôn |
| [002](../../api/Migrations/002.sql) | Sổ XP, cấu hình mục tiêu chu kỳ và các ID đã tính |
| [003](../../api/Migrations/003.sql) | Mốc thế giới và ngữ cảnh lượt học không chứa câu trả lời thô |

Store.Migrate giữ advisory lock khi khởi động. schema_migrations đánh dấu sau khi hoàn tất từng script. DDL dùng IF NOT EXISTS, seed không ghi đè định nghĩa hiện có. Nếu gián đoạn, đối chiếu cấu trúc với script và chạy lại bản ứng dụng cùng phiên bản. Không sửa migration đã áp dụng.
Mỗi ghi v1 khóa hàng accounts tương ứng trong transaction ngắn. Vị trí dùng saveVersion. UNIQUE theo player và eventId, attemptId, hoặc nguồn XP và kỳ ngăn ghi lặp. Việc đọc bảng xếp hạng tổng hợp trực tiếp ledger, chưa có cache dùng chung.

## Kế hoạch nâng cấp và quay lui

1. Tạm ngừng ghi, tạo bản sao nhất quán theo mục 5 của RUNBOOK. Thử phục hồi sang schema mới và so sánh số tài khoản, saves, stage, words, completed và các ID chưa ánh xạ. Kiểm tra quyền sở hữu bản backup.
2. Khởi động phiên bản mới trên bản sao. Ba bảng cũ được giữ. Lần dùng v1 đầu tiên chụp state JSON, nhập bookmark nhận dạng được và chọn hành động đầu của stage cũ. Không suy diễn bằng chứng con, lịch ôn hoặc XP. Không có tọa độ cũ thì dùng spawn.
3. Chọn một nguồn ghi sau khi chuyển đổi. Import chỉ chạy một lần cho mỗi player. Các ghi sau đó vào /api/save và v1 không có đồng bộ hai chiều. Không dùng giao diện cũ và mới để ghi tiến độ song song. Nếu cần chuyển tiếp dữ liệu mới sang ứng dụng cũ, phải đối soát riêng trước khi mở lại ghi.
4. Khi rollback, tạm ngừng ghi, chụp thêm một bản sao, giữ tất cả bảng mới. Khởi chạy binary d3948e4 với cùng schema, kiểm tra đăng nhập và GET /api/save. Bản cũ chỉ thấy save gốc và vẫn có giới hạn ghi 5.000 từ. Giữ chế độ bảo trì nếu save vượt mốc này. Có thể cần đăng nhập lại khi khóa Data Protection thay đổi. Khi triển khai lại v1, tiến độ mới còn trong bảng v1.
5. Nếu phải phục hồi backup, nạp vào schema riêng, kiểm tra trước khi đổi kết nối. Không DROP, không reset, không xóa volume. Không tự khôi phục đè dữ liệu sau thời điểm backup.

### Tái hiện kiểm thử migration

Dừng mọi API trên 8080. Dùng bản build riêng của commit d3948e4, đặt BASELINE_DLL là đường dẫn tuyệt đối đến api.dll. Cài mysql và mysqldump. Dùng MySQL local dành riêng cho test, thông tin admin thử nghiệm trong file tùy chọn bảo vệ quyền đọc. Đặt MYSQL_TEST_USER và MYSQL_TEST_PORT. ConnectionStrings__Maple phải bắt đầu bằng Server=127.0.0.1;Port=<cổng>; và không chứa Database. Chạy dotnet build api rồi bash tests/backend/migration.sh. Script tạo schema ngẫu nhiên và giữ bản sao trong thư mục tạm quyền riêng tư. Không đưa các tệp này lên GitHub.

### File thay đổi

- api/Program.cs, Accounts.cs, api.csproj tích hợp các route và tài nguyên.
- api/Store.cs và Migrations/001.sql đến 003.sql xử lý MySQL và transaction.
- api/Progress.cs, Learning.cs, Rewards.cs, World.cs, Milestones.cs, GuestImport.cs, Registry.cs, milo.json và registry.json xử lý nghiệp vụ.
- tools/backend-registry.mjs tạo danh mục xác minh. smoke.sh kiểm tra biên của API cũ.
- tests/backend/ gồm integration.py, rewards.py, edge.py, legacy.py, migration.sh, fixture.sh, volume.py và unit/{Checks.csproj,Program.cs}.
- .github/workflows/backend-integration.yml chạy build, unit và Compose trên runner tạm.
- docs/backend/ gồm README.md, operations.md và openapi.yaml.

### Giới hạn kiểm chứng

Chưa chạy trên dữ liệu người dùng thật. Preview Babylon và luồng nhập localStorage cần nhóm frontend tích hợp. Hệ thống xác minh câu trả lời đóng và thứ tự hành động, chưa thể chứng minh người chơi không xem gợi ý ngoài phiên, không gian lận di chuyển hoặc tự viết câu trả lời mở. Không dùng điểm hiện tại làm kết quả thi chính thức.

## Kết quả bàn giao

Bản code 032e3a5 đã qua [GitHub Actions](https://github.com/thayvo/maple-street/actions/runs/53229422321) với build .NET 10, 13 kiểm tra unit, Docker Compose, cả hai smoke script và API integration. Trên MySQL 8.4.13 local độc lập, đã chạy đủ các mốc 4.999, 5.000, 5.001, 5.029, 10.000 ID giả lập, thử gửi lại cùng batch và kiểm tra phân trang. Test migration qua cả bảy stage, khởi tạo rỗng, ngắt sau DDL đầu, chạy lặp, rollback binary, nâng cấp lại, restore dump và giữ ID lạ. Test đồng thời dùng hai phiên để claim cả ba kỳ, mỗi kỳ trả đúng một lần XP. Test biên thời gian kiểm tra hàm chuyển kỳ bằng thời gian giả lập, không chờ hết tháng ngoài thực tế.

## Phase 7–9 · kiểm tra nâng cấp từ 1daf0f1

| Script | Thay đổi |
|---|---|
| [004](../../api/Migrations/004.sql) | question_reviews và chỉ mục hàng đợi luyện lại. Tách mốc sửa đúng khỏi lịch ôn hiện có. Không tự suy diễn lịch sử sửa lỗi trước khi nâng cấp. |
| [005](../../api/Migrations/005.sql) | player_profiles, study_days, achievement_definitions, npc_unlock_rules. Tạo ngày học từ lượt đã có theo UTC+7. |
| [006](../../api/Migrations/006.sql) | Chỉ mục theo thời điểm lượt học, bản ghi sync, mastery và eventId. Kiểm tra tên và cột để tiếp tục sau DDL gián đoạn. |

Dừng ghi, sao lưu, thử trên bản sao và kiểm tra dung lượng trước khi tạo index. Có thể quay lại binary 1daf0f1 mà vẫn giữ bảng mới. Tính năng luyện lại và profile mới chỉ khả dụng khi trở về phiên bản hỗ trợ chúng. Nếu cho ghi trong thời gian rollback, đối soát các lượt phát sinh trong khoảng đó trước khi mở lại. Bộ test tự động dùng d3948e4 làm binary cũ để kiểm tra lịch sử trước v1.

Từ root repo, dùng Node 24, SDK .NET 10, Python 3 và đường dẫn tuyệt đối APPROVED trỏ tới checkout riêng của PR #19 tại 0d10d7c0020ac8f7141078e15ac85e80b40de3a2. Không sửa checkout đó. Các lệnh HTTP chỉ chạy khi đã khởi động API riêng cho test.

```bash
dotnet build api -c Release
dotnet run --project tests/backend/unit
node tools/backend-registry.mjs "$APPROVED" --check
node tests/backend/shared.ts "$APPROVED"
python3 tools/backend-audio.py --check
python3 -m openapi_spec_validator docs/backend/openapi.yaml
python3 tests/backend/phase7.py
python3 tests/backend/phase8.py
python3 tests/backend/phase9.py --static
```

Cài openapi-spec-validator trong môi trường Python riêng. Bỏ --static nếu chạy API trực tiếp khi chưa dựng wwwroot. Test phase7 so sánh với [response thực](event-examples.json). Chỉ dùng --record khi đã duyệt thay đổi contract. Dùng database test mới khi chạy lại nhiều lần để tránh các bảng xếp hạng cũ hoặc giới hạn đăng nhập. Workflow backend-integration có hai job độc lập, một cho build và Compose, một cho migration, rollback, restore và 10.000 ID giả lập. Dùng --check để phát hiện registry thay đổi ngoài quy trình.

### Báo cáo đo thử ngày 02/01/2027

Bản code 6a85272 [đạt cả hai job](https://github.com/thayvo/maple-street/actions/runs/53231936202). Build Release local 0 warning, 0 error. Đã kiểm tra shared fixtures trên hai runtime, 20 ví dụ API, góc xoay, xác minh có gợi ý, queue retry sau tải lại, bootstrap, profile, analytics, idempotency, checksum audio, migration và rollback bằng dữ liệu thử.

Trên một tài khoản có 10.000 bookmark tổng hợp, MySQL 8.4.13 và API .NET 10 Debug cùng môi trường, 20 GET /bootstrap tuần tự sau một lần làm nóng cho trung vị 26,69 ms, P95 62,93 ms. JSON sau khi serialize gọn bằng Python dài 1.636 byte. Không đo tải đồng thời hay độ trễ Internet. Đây là số đo thử local, không phải cam kết hiệu năng.
