# Chạy, kiểm tra và khôi phục Maple Street

Các ví dụ dùng Bash trên Linux, macOS hoặc WSL2. Bắt đầu từ thư mục gốc chứa compose.yaml. Nếu đã có bản sao dự án, bỏ qua bước clone.

```bash
git clone https://github.com/thayvo/maple-street.git
cd maple-street
git status --short
```

| Mục tiêu | Cách chạy | Lưu tiến độ |
| --- | --- | --- |
| Sửa giao diện và học thử | Mục 1 | Trình duyệt |
| Sử dụng tài khoản và bảng xếp hạng | Mục 2 | MySQL trong Docker |
| Gỡ lỗi .NET | Mục 3 | MySQL cài trên máy |

Bản tĩnh và Compose mặc định cùng dùng cổng 8080. Hãy dừng bản tĩnh trước khi chạy Compose. Giữ nguyên tên máy khi thử. Trình duyệt tách localStorage của localhost và 127.0.0.1, còn cookie có thể được chia sẻ giữa các cổng cùng tên máy. Dùng hồ sơ trình duyệt riêng cho mỗi môi trường.

## 1. Giao diện tĩnh

Cài Node.js 24, npm và Python 3. Chạy lại build sau khi thay đổi mã hoặc dữ liệu.

```bash
node --version
npm ci
node catalog-test.mjs
npm run build
cat dist/mode.txt
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Mở [trò chơi](http://127.0.0.1:8080/). Giá trị `local` nghĩa là lưu trên trình duyệt. Dừng máy chủ bằng Ctrl+C. Không thay đổi mode thành server nếu chỉ dùng máy chủ tĩnh.

## 2. Chạy cả API và MySQL bằng Docker

Cần Docker Engine hoặc Docker Desktop, Compose V2 hỗ trợ --wait và OpenSSL. Khối lệnh dưới giữ nguyên tệp .env nếu tệp đã có.

```bash
docker version
docker compose version
umask 077
if [ ! -e .env ]; then
  secret=$(openssl rand -hex 24) && printf 'MAPLE_PASSWORD=%s\n' "$secret" > .env
  unset secret
fi
git check-ignore .env
docker compose config --quiet
docker compose up -d --build --wait --wait-timeout 180
docker compose ps
```

Dịch vụ db cần ở trạng thái healthy. App nhận kết nối tại [127.0.0.1:8080](http://127.0.0.1:8080/). Container ứng dụng tìm MySQL bằng tên máy db trong mạng Compose. Kiểm tra log và tên bảng bằng lệnh sau.

```bash
docker compose logs --tail=40 app
docker compose exec -T db sh -c 'MYSQL_PWD="$MYSQL_PASSWORD" mysql -u"$MYSQL_USER" "$MYSQL_DATABASE" -e "SHOW TABLES"'
```

Khi API đã khởi động, có ba bảng accounts, account_sessions và saves. Không chia sẻ tệp .env, đầu ra cấu hình đầy đủ hay log chứa mật khẩu do MySQL tạo. Thay đổi .env sau khi tạo volume không tự đổi mật khẩu trong MySQL.

```bash
# Dựng lại ứng dụng sau khi sửa mã
docker compose up -d --build app
# Khi kết thúc buổi học
docker compose down
```

Lệnh down giữ volume. Không thêm cờ -v khi cần giữ dữ liệu. Sau khi tạo lại container, khóa Data Protection có thể thay đổi khiến phiên hết hiệu lực. Hãy đăng nhập lại.

## 3. Chạy trực tiếp .NET 10 và MySQL 8.4

Cần Node.js 24, .NET SDK 10, MySQL 8.4 đang chạy ở 127.0.0.1:3306 và công cụ mysql. Trước tiên kiểm tra database phát triển và tài khoản thử.

```bash
dotnet --version
mysql --version
mysql -u root -p -e "SHOW DATABASES LIKE 'maple_dev'; SELECT User, Host FROM mysql.user WHERE User='maple_dev';"
```

Chỉ chạy khối sau **một lần**, khi chưa có database và tài khoản trên. Nếu máy dùng quản trị qua socket, thay mysql -u root -p bằng lệnh quản trị đã cấu hình trên máy. Lệnh tạo mật khẩu mới và lưu trong thư mục cá nhân bên ngoài repo.

```bash
umask 077
mkdir -p "$HOME/.config/maple-street"
credential="$HOME/.config/maple-street/mysql-dev"
if [ ! -e "$credential" ]; then
  openssl rand -hex 24 > "$credential" &&
  mysql -u root -p <<SQL
CREATE DATABASE maple_dev CHARACTER SET utf8mb4;
CREATE USER 'maple_dev'@'127.0.0.1' IDENTIFIED BY '$(cat "$credential")';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, REFERENCES ON maple_dev.* TO 'maple_dev'@'127.0.0.1';
SQL
fi
```

Nếu bước SQL lỗi, kiểm tra phần đã tạo trước khi thử lại. Giữ nguyên tệp mật khẩu. Từ thư mục gốc, dựng web và ghép tài nguyên vào wwwroot của bản publish. Thao tác này chỉ chỉnh mode.txt trong thư mục tạm.

```bash
(
  set -eu
  npm ci
  npm run build
  out=$(mktemp -d)
  dotnet publish api/api.csproj -c Release -o "$out"
  mkdir -p "$out/wwwroot"
  cp -R dist/. "$out/wwwroot/"
  printf 'server\n' > "$out/wwwroot/mode.txt"
  pw=$(cat "$HOME/.config/maple-street/mysql-dev")
  export ConnectionStrings__Maple="Server=127.0.0.1;Port=3306;Database=maple_dev;User ID=maple_dev;Password=$pw;"
  cd "$out"
  dotnet api.dll --urls=http://127.0.0.1:5056
)
```

Mở [127.0.0.1:5056](http://127.0.0.1:5056/). Ctrl+C để dừng. Nếu cần gỡ lỗi qua IDE, cấu hình biến môi trường trên máy và đặt thư mục web root trỏ đến bản web đã dựng với mode server. Không ghi chuỗi kết nối vào kho mã nguồn.

## 4. Kiểm tra kết nối và tài khoản

Mở terminal thứ hai ở thư mục gốc. Chọn đúng cổng đã chạy.

```bash
export BASE_URL=http://127.0.0.1:8080
# Nếu dùng .NET trực tiếp, thay dòng trên bằng
# export BASE_URL=http://127.0.0.1:5056
curl -fsS "$BASE_URL/mode.txt"
curl -fsS "$BASE_URL/api/me"
curl -fsS "$BASE_URL/api/leaderboard"
```

Kết quả lần đầu gồm server, `{"username":null}` và một mảng JSON. Nếu trả trang HTML, kiểm tra lại địa chỉ và cổng.

### Kiểm tra tự động trên cơ sở dữ liệu thử

```bash
sh smoke.sh
sh account-smoke.sh
```

Bài đầu ghi sổ 5.000 từ thử rồi kiểm tra giới hạn, giá trị lỗi và phiên khách. Bài thứ hai dùng Python 3, tạo **hai tài khoản thật trong database thử** và kiểm tra đăng ký, đăng nhập, đổi mật khẩu, thu hồi phiên, bảng xếp hạng, nhiệm vụ. Chạy trên database thử mới để các tài khoản còn trong top 100.

### Tự kiểm tra bằng curl

Chỉ chạy trên database thử. Khối lệnh tạo thêm một tài khoản ngẫu nhiên và xóa tệp cookie tạm khi hoàn tất. Mật khẩu chỉ phục vụ lần chạy thử này.

```bash
(
  set -eu
  umask 077
  jar=$(mktemp)
  trap 'rm -f "$jar"' EXIT
  name="Demo_$(openssl rand -hex 5)"
  pw=$(openssl rand -hex 18)
  next=$(openssl rand -hex 18)
  api() {
    curl -fsS -b "$jar" -c "$jar" -H 'Content-Type: application/json' "$@"
    printf '\n'
  }
  credentials() {
    printf '{"username":"%s","password":"%s"}' "$name" "$1"
  }

  credentials "$pw" | api --data-binary @- "$BASE_URL/api/register"
  api "$BASE_URL/api/me"
  printf '%s' '{"stage":2,"words":["Moss","moss","Fridge"],"completed":["daily:demo"]}' |
    api -X PUT -H "X-Maple-User: $name" --data-binary @- "$BASE_URL/api/save"
  api "$BASE_URL/api/save"
  api "$BASE_URL/api/leaderboard"
  printf '{"currentPassword":"%s","newPassword":"%s"}' "$pw" "$next" |
    api --data-binary @- "$BASE_URL/api/password"
  api -d '{}' "$BASE_URL/api/logout"
  credentials "$next" | api --data-binary @- "$BASE_URL/api/login"
  api "$BASE_URL/api/save"
  api -d '{}' "$BASE_URL/api/logout"
)
```

Khi đăng nhập lại, sổ có Moss, Fridge và khóa daily:demo. Điểm bằng 2 vì Moss và moss được tính một lần. Các lệnh ghi trả 204 sẽ in dòng trống.

## 5. Sao lưu và thử phục hồi

Mẫu dưới dành cho Compose với bảng InnoDB. Tránh thay đổi cấu trúc bảng khi sao lưu. Đặt bản sao ngoài repo, trên ổ đĩa được bảo vệ. Tệp SQL chứa thông tin tài khoản, mã băm và dữ liệu học. Không đưa tệp lên Git hoặc gửi cho AI.

```bash
umask 077
backup_dir="$HOME/maple-backups"
mkdir -p "$backup_dir"
backup=$(mktemp "$backup_dir/maple-XXXXXXXX")
if docker compose exec -T db sh -c '
  MYSQL_PWD="$MYSQL_PASSWORD" mysqldump -u"$MYSQL_USER" \
    --single-transaction --quick --no-tablespaces --set-gtid-purged=OFF \
    --skip-add-drop-table "$MYSQL_DATABASE"
' > "$backup" && test -s "$backup"; then
  mv "$backup" "$backup.sql"
  printf 'Đã tạo %s.sql\n' "$backup"
else
  printf 'Sao lưu thất bại, không dùng tệp tạm.\n' >&2
fi
```

Thử phục hồi trong cùng terminal vào **project Compose mới**. Tên project ngẫu nhiên tạo volume riêng theo cấu hình hiện tại. Chỉ chạy db để tránh trùng cổng. Nếu đã đổi sang volume chung hoặc external, kiểm tra đích trước khi nhập. Không nhập trực tiếp vào máy đang phục vụ người chơi.

```bash
(
  set -eu
  test -s "$backup.sql"
  project="maple-check-$(openssl rand -hex 5)"
  printf 'Project phục hồi thử: %s\n' "$project"
  docker compose -p "$project" up -d --wait --wait-timeout 180 db
  docker compose -p "$project" exec -T db sh -c '
    MYSQL_PWD="$MYSQL_PASSWORD" mysql -u"$MYSQL_USER" "$MYSQL_DATABASE"
  ' < "$backup.sql"
  for target in original restored; do
    if [ "$target" = original ]; then set --; else set -- -p "$project"; fi
    printf '%s\n' "$target"
    docker compose "$@" exec -T db sh -c '
      MYSQL_PWD="$MYSQL_PASSWORD" mysql -u"$MYSQL_USER" "$MYSQL_DATABASE" \
        -e "SELECT COUNT(*) AS players FROM accounts; SELECT COUNT(*) AS notebooks FROM saves;"
    '
  done
  docker compose -p "$project" down
)
```

Đối chiếu số lượng, tính đến dữ liệu phát sinh sau lúc sao lưu. Kiểm tra thêm một bản ghi thử trong bản phục hồi trước khi tin cậy bản sao. Volume thử còn sau lệnh down, cần quản lý như dữ liệu nhạy cảm. Khi có sự cố thật, giữ nguyên database hiện tại, sao lưu thêm, thử khôi phục riêng và rà soát thay đổi mới trước khi chuyển ứng dụng.

## 6. Chẩn đoán nhanh

| Dấu hiệu | Cách kiểm tra |
| --- | --- |
| Cổng 8080 đã có người dùng | Kiểm tra docker compose ps, dừng máy chủ tĩnh bằng Ctrl+C nếu đang chạy. |
| Không thấy tài khoản | mode.txt phải trả server. Hãy mở web do API phục vụ. |
| MySQL lỗi hoặc db unhealthy | Kiểm tra docker compose ps và log app. So sánh cấu hình với mật khẩu lúc khởi tạo volume. |
| API chạy nhưng trang chủ 404 | Bảo đảm thư mục chạy có wwwroot/index.html và wwwroot/mode.txt. |
| Từ mới chưa hiện | Kiểm tra ielts.tsv, vocabulary/, chạy lại build rồi tải lại trang. |
| HTTP 400 hoặc 415 | Kiểm tra từng trường và Content-Type application/json. Gửi cả {} khi đăng xuất. |
| HTTP 401 hoặc 409 | Kiểm tra phiên bằng /api/me. Tên đăng ký có thể đã tồn tại hoặc tab đang lưu nhầm hồ sơ. |
| HTTP 403 hoặc 429 | Dùng cùng giao thức, host và cổng. Kiểm tra reverse proxy. Chờ hết cửa sổ 1 phút nếu bị giới hạn. |
| Phiên mất sau khi tạo lại container | Đăng nhập lại. Với môi trường dùng lâu dài, lưu khóa Data Protection bền vững và giới hạn quyền truy cập. |

Trước khi mở dịch vụ ra Internet, cấu hình HTTPS, proxy tin cậy và sao lưu đã thử phục hồi. Kiểm tra host, giao thức gốc và IP khách ASP.NET nhận được. Tránh nhận tiêu đề chuyển tiếp từ máy không tin cậy.

## 7. Chia nhánh và quay lại bản ổn định

Chia việc theo phạm vi như feature/ielts-environment cho dữ liệu, feature/listening-review cho giao diện và feature/mission-history cho API. Chỉ một người phụ trách ghép thay đổi chung trong game.js và build.mjs mỗi đợt.

```bash
git status --short
git switch main
git pull --ff-only
git switch -c feature/ielts-environment
# Sau khi thực sự sửa nội dung
node catalog-test.mjs
npm run build
git diff --check
git add ielts.tsv
git diff --cached --stat
git commit -m "feat: add environment vocabulary practice"
git push -u origin feature/ielts-environment
```

Mở PR vào main, ghi cách thử và phần chưa kiểm tra. Nếu cần hoàn tác, bắt đầu từ cây làm việc sạch và tạo nhánh sửa lỗi. Git revert tạo commit bù, giữ lịch sử cho cộng tác viên.

```bash
git switch main
git pull --ff-only
git switch -c fix/revert-regression
git log --first-parent --oneline -12
read -r -p "SHA cần hoàn tác: " sha
git show --no-patch --format='%h %p %s' "$sha"
```

Chọn **một** lệnh theo số commit cha. Với commit thường hoặc squash dùng `git revert --no-edit "$sha"`. Với merge commit vào main, xác nhận cha thứ nhất là main trước khi dùng `git revert -m 1 --no-edit "$sha"`. Khi xung đột, kiểm tra `git status`, giải quyết rồi dùng `git revert --continue` hoặc hủy lần hoàn tác đang dở bằng `git revert --abort`.

```bash
npm run build
dotnet build api/api.csproj
git push -u origin fix/revert-regression
```

Chạy kiểm thử ở mục 4 trên bản sửa trước khi merge. Git revert chỉ hoàn tác mã. Kiểm tra tương thích bảng và tiến độ trước khi dựng lại dịch vụ. Không đặt lại lịch sử nhánh dùng chung hoặc ghi đè dữ liệu người chơi để xử lý lỗi giao diện.

Tham khảo [Docker Compose up](https://docs.docker.com/reference/cli/docker/compose/up/), [MySQL 8.4 mysqldump](https://dev.mysql.com/doc/refman/8.4/en/mysqldump.html) và [git revert](https://git-scm.com/docs/git-revert).
