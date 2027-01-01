# Hướng dẫn phát triển Maple Street

Xem [RUNBOOK.md](RUNBOOK.md) để chạy Docker hoặc .NET trực tiếp, thử API, sao lưu và hoàn tác commit.

## Bản đồ mã nguồn

- index.html chứa giao diện, bảng nhiệm vụ, sổ từ và cửa sổ hội thoại.
- game.js tạo mô hình bằng Three.js. item() liên kết một nhóm mesh với tên, IPA, nghĩa, câu tiếng Anh và bản dịch. hit() ưu tiên điểm chọn, sau đó dùng Raycaster. Đổi vị trí mô hình cần kiểm tra lại tâm hộp giới hạn sau updateMatrixWorld().
- raster.js chiếu tam giác lên Canvas với bộ đệm chiều sâu. raster() trong game.js lưu nền phố và ảnh nhân vật theo hướng, tránh dựng lại toàn cảnh mỗi khung. Thay đổi hình học cần dựng lại bộ đệm. Căn bếp tạo khi người chơi vào nhà.
- tick() cập nhật chuyển động và khoảng cách của Milo. approach() đưa người chơi tới đối tượng. chat() dùng luật từ khóa. advance(n) chỉ chuyển trạng thái khi n đúng với bước hiện tại.
- voice/ chứa âm thanh từng từ. build.mjs đóng gói thư viện, font, thông báo bản quyền và âm thanh, ghi mode.txt là local. Dockerfile đổi thành server khi ghép cùng API.
- api/Program.cs quản lý bảng saves. Cấu hình bằng ConnectionStrings__Maple. Frontend và API dùng cùng origin. Cookie khách HttpOnly SameSite Strict tồn tại 90 ngày. Hồ sơ khách tách biệt với tài khoản.
- api/Accounts.cs quản lý bảng accounts và account_sessions, dùng PasswordHasher của ASP.NET Core Identity và cookie xác thực có thời hạn 14 ngày. Tài khoản chỉ có ở bản dùng API. Tạo lại container có thể làm hết phiên nếu không giữ khóa Data Protection.
- account.js chứa giao diện tài khoản và bảng xếp hạng. study.js quản lý luyện từ. Lịch sử trả lời cục bộ tách khỏi dữ liệu sổ từ trên máy chủ.
- catalog.js ghép dữ liệu đồ vật với vocabulary/ và ielts.tsv. Khi thay nội dung, chạy node catalog-test.mjs và npm run build. Kiểm tra tự động xác nhận cấu trúc dữ liệu, chưa thể xác nhận nghĩa và ngữ cảnh từng từ.

## Kiểm tra API

Chạy trên cơ sở dữ liệu thử cục bộ. Bài thứ hai tạo hai tài khoản thử. Cả hai nhận biến BASE_URL, mặc định là http://127.0.0.1:8080.

```bash
sh smoke.sh
sh account-smoke.sh
```

| Đường dẫn | Hành vi |
| --- | --- |
| GET /api/me | Trả về `{"username":null}` khi chưa đăng nhập, hoặc tên người chơi. |
| POST /api/register, POST /api/login | Nhận username và password, đăng nhập ngay khi thành công. Username dài 3–24 ký tự gồm chữ ASCII, số hoặc gạch dưới. Mật khẩu dài 10–128 ký tự và không được chỉ có khoảng trắng. |
| POST /api/password | Nhận currentPassword và newPassword. Khi đổi thành công, giữ phiên hiện tại và thu hồi các phiên khác. |
| POST /api/logout | Gửi JSON `{}`. Hủy phiên hiện tại và quay lại hồ sơ khách. |
| GET /api/save | Trả null khi chưa có sổ hoặc JSON tiến độ của hồ sơ hiện tại. |
| PUT /api/save | Ghi tiến độ và trả 204. Sai định dạng hoặc vượt giới hạn số mục trả 400. |
| GET /api/leaderboard | Tối đa 100 người đã đăng ký, xếp giảm dần theo số từ đã lưu, đồng điểm xếp theo tên. Không xếp khách. |

Gửi JSON cùng origin với Content-Type application/json. Các lệnh đăng ký, đăng nhập và đổi mật khẩu dùng chung hạn mức 24 yêu cầu/phút/IP. Có thể gửi `X-Maple-User` khi đọc hoặc ghi sổ. Giá trị là username hiện tại hoặc chuỗi rỗng cho khách. Máy chủ trả 409 nếu phiên của tab đã thay đổi. Không tự ghép dữ liệu khách vào hồ sơ đăng nhập.

Ví dụ dữ liệu tiến độ

```json
{"stage":2,"words":["Moss","Pickup truck"],"completed":["daily:demo"]}
```

- stage từ 0 đến 6. words tối đa 5.000 mục riêng biệt, mỗi mục 1–45 ký tự. Cho phép tối đa 10.000 phần tử đầu vào trước khi loại trùng để hỗ trợ ghép hai sổ.
- completed là danh sách khóa nhiệm vụ tùy chọn, tối đa 2.000 khóa riêng biệt, mỗi khóa 1–100 ký tự. Khi máy khách cũ bỏ qua trường này, máy chủ giữ lịch sử đã có. Gửi mảng rỗng để xóa danh sách.
- Máy chủ cắt khoảng trắng hai đầu, loại trùng không phân biệt hoa thường, giữ dạng viết đầu tiên. Không chấp nhận chuỗi rỗng hoặc chứa ký tự điều khiển bên trong. Giới hạn thân yêu cầu là 3 MiB.
- Sổ ghi toàn bộ trạng thái. Hai tab cùng hồ sơ có thể ghi đè nhau. Điểm do máy chủ đếm từ danh sách người chơi gửi, chưa xác minh mức thành thạo. Không dùng cho phần thưởng có giá trị.

## Kiểm thử giao diện

1. Mở bằng hồ sơ mới. Thử đi bộ, chạm vào xe bán tải, hộp thư và rêu, mở IPA rồi nghe âm thanh.
2. Thử nói chuyện trước khi nhận nhiệm vụ. Bước không được nhảy cóc. Sau khi dắt Milo và tìm rêu, nhập câu hỏi nước cho Mia. Gặp Sam, thử câu chưa hỗ trợ rồi thử lời giới thiệu.
3. Về nhà. Xem từ bằng sổ không được hoàn tất nhiệm vụ. Chọn bát dưới sàn, cho nước, kiểm tra 6/6. Tải lại rồi chơi lại, giữ sổ.
4. Kiểm tra màn hình nhỏ, góc nhìn cố định, vị trí nút và thời gian dựng hình. Kiểm tra lại với MySQL sau khi khởi động lại ứng dụng.

## Hướng tiếp theo

Tách nội dung ra JSON có ID ổn định trước khi thêm phòng. Thêm bài nghe ẩn tên và bài ôn lỗi sai. Tách trạng thái nhiệm vụ khỏi logic hội thoại. Sau đó thêm cảnh cửa hàng và phòng khách. Nếu tích hợp mô hình ngôn ngữ, gọi từ API, giới hạn chi phí, giữ chế độ kịch bản khi mất mạng và kiểm tra điều kiện nhiệm vụ độc lập. Trước khi triển khai rộng cần có kế hoạch lưu giữ và xóa dữ liệu, quy trình khôi phục tài khoản, giới hạn yêu cầu cho API tiến độ, TLS và sao lưu đã kiểm tra.
