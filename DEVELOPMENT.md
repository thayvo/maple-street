# Development notes

## Bản đồ mã nguồn

- index.html chứa giao diện, bảng nhiệm vụ, sổ từ và cửa sổ hội thoại.
- game.js tạo mô hình bằng Three.js. item() liên kết một nhóm mesh với tên, IPA, nghĩa, câu tiếng Anh và bản dịch. hit() ưu tiên điểm chọn, sau đó dùng Raycaster. Đổi vị trí mô hình cần kiểm tra lại tâm hộp giới hạn sau updateMatrixWorld().
- raster.js chiếu tam giác lên Canvas với bộ đệm chiều sâu. raster() trong game.js lưu nền phố và ảnh nhân vật theo hướng, tránh dựng lại toàn cảnh mỗi khung. Thay đổi hình học cần dựng lại bộ đệm. Căn bếp tạo khi người chơi vào nhà.
- tick() cập nhật chuyển động và khoảng cách của Milo. approach() đưa người chơi tới đối tượng. chat() dùng luật từ khóa. advance(n) chỉ chuyển trạng thái khi n đúng với bước hiện tại.
- voice/ chứa âm thanh từng từ. build.mjs đóng gói thư viện, font, thông báo bản quyền và âm thanh, ghi mode.txt là local. Dockerfile đổi thành server khi ghép cùng API.
- api/Program.cs tạo bảng saves lúc khởi động. Cấu hình bằng ConnectionStrings__Maple. Frontend và API dùng cùng origin. Cookie khách HttpOnly SameSite Strict tồn tại 90 ngày. DB chỉ lưu mã định danh băm, JSON và thời điểm cập nhật.

## Kiểm tra API

Chạy khi Compose đã sẵn sàng. Ví dụ dưới dùng phiên khách thử riêng.

```sh
sh smoke.sh
```

GET /api/save ban đầu trả null. PUT /api/save nhận stage từ 0 tới 6 và words tối đa 100 mục, mỗi mục dài 1 đến 45 ký tự có nội dung. Thành công trả 204. Dữ liệu không hợp lệ trả 400. API không xác minh chơi thật. Không dùng cho điểm thưởng có giá trị. Người chơi trên cùng hồ sơ trình duyệt có thể có chung dữ liệu cục bộ. Nếu mất kết nối, kiểm tra sổ từ và tải lại để đồng bộ. Tránh chơi đồng thời nhiều tab vì lần ghi sau có thể ghi đè.

## Kiểm thử giao diện

1. Mở bằng hồ sơ mới. Thử đi bộ, chạm vào xe bán tải, hộp thư và rêu, mở IPA rồi nghe âm thanh.
2. Thử nói chuyện trước khi nhận nhiệm vụ. Bước không được nhảy cóc. Sau khi dắt Milo và tìm rêu, nhập câu hỏi nước cho Mia. Gặp Sam, thử câu chưa hỗ trợ rồi thử lời giới thiệu.
3. Về nhà. Xem từ bằng sổ không được hoàn tất nhiệm vụ. Chọn bát dưới sàn, cho nước, kiểm tra 6/6. Tải lại rồi chơi lại, giữ sổ.
4. Kiểm tra màn hình nhỏ, góc nhìn cố định, vị trí nút và thời gian dựng hình. Kiểm tra lại với MySQL sau khi khởi động lại ứng dụng.

## Hướng tiếp theo

Tách nội dung ra JSON có ID ổn định trước khi thêm phòng. Thêm bài nghe ẩn tên và bài ôn lỗi sai. Tách trạng thái nhiệm vụ khỏi logic hội thoại. Sau đó thêm cảnh cửa hàng và phòng khách. Nếu tích hợp mô hình ngôn ngữ, gọi từ API, giới hạn chi phí, giữ chế độ kịch bản khi mất mạng và kiểm tra điều kiện nhiệm vụ độc lập. Trước khi triển khai rộng cần có kế hoạch lưu giữ và xóa dữ liệu, xác thực, giới hạn yêu cầu, TLS và sao lưu.
