# Maple Street · City Journey

Bản thử WebGL2, Babylon.js ESM, React và TypeScript strict. Chạy từ repo đầy đủ trên Node 24. Thư mục journey cần game.js, city.js, vocabulary và voice ở cấp trên.

```sh
cd journey
npm ci
npm test
npm run build
npm run preview
```

Mở URL Vite in ra. Khi phát triển dùng `npm run dev`. Bản cũ vẫn dùng lệnh ở thư mục gốc. Hai cổng khác nhau có localStorage riêng. Để thử đọc hồ sơ khách cùng origin, phục vụ hai bản tĩnh từ cùng giao thức, máy chủ và cổng ở hai đường dẫn. Không chạy bản thử trên dữ liệu production.

## Đi cùng Milo

- WASD di chuyển, Shift chạy, kéo chuột xoay, V đổi góc nhìn. Trên màn hình nhỏ dùng các phím hướng, vuốt và chạm. E chọn mục gần, hoặc nhấp trực tiếp vào mô hình trong tầm. Esc đóng.
- Đeo dây cho Milo. Qua cửa mở sẵn, chọn rêu cạnh hộp thư. Đi tiếp ra vỉa hè rồi rẽ phải đến Mia. Nhập “Could I have some water for my dog?”.
- Đi dọc vỉa hè tới Sam, chọn “Yes, this is Milo.”. Quay lại lối giữa hộp thư và rêu, qua cửa vào trong. Chọn bát xanh và cho Milo uống nước.
- Mũi tên chỉ hướng thẳng tới mục tiêu. Đi vòng hàng rào và xe. Bản lưu v2 giữ vị trí, góc xoay, camera, Milo, đồ gia dụng, từ và khóa hoàn thành. Với dữ liệu cũ thiếu tọa độ, các bước 1–4 bắt đầu ngoài phố, các bước 0, 5 và 6 bắt đầu trong nhà.
- Xem [hợp đồng đề xuất](CONTRACT.md) và [ID](ids.json). Không đồng bộ tài khoản. Không ghi lên mapleV1, mapleStudyV1 hoặc maple.charts.v1.

## Phase 4

- Beginner cho phép dùng câu mẫu. Câu đó được tính là có hỗ trợ. Practice ẩn gợi ý ban đầu, nhấn mẫu chỉ điền vào ô nhập. Challenge không hiển thị mẫu. Khi đã xem gợi ý của một người, đổi chế độ hay tải lại không xóa dấu hỗ trợ của người đó trong lượt chơi hiện tại.
- Ở bước 5, cầm bát, đến bồn rửa, mở vòi, hứng nước, quay về vị trí cũ, đặt bát rồi mời Milo uống. Beginner còn có đường chơi cũ dùng nước của Mia. Khi muốn thử cửa, đứng cách ngưỡng ít nhất nửa mét và giữ Milo cùng phía. Dùng phím di chuyển để đứng dậy sau khi ngồi.
- Bánh xe chuột chỉnh khoảng cách. Mở Tùy chỉnh để đổi độ nhạy, thu gọn giao diện và chọn tỷ lệ dựng hình Low 65%, Medium 82%, High 100%. Các số liệu đo hiển thị trong bảng này. Gói Vite chính khoảng 1,49 MB trước gzip, còn cảnh báo chunk lớn.
- Dùng ảnh chụp trạng thái khách tại cùng origin. Khóa mapleJourney.preview.v1 chứa trường version 2. Đọc lần lượt bản chính, .backup rồi mapleV1. Không trộn hồ sơ. Trước khi thay bản hỏng, lưu nguyên văn ở khóa .corrupt riêng. Nếu không lưu được bản hỏng, dừng ghi và báo lỗi. Không có đồng bộ nhiều tab hoặc tài khoản.
- Các vật thể mới có objectId từ tên kỹ thuật tiếng Anh, ví dụ maple.coffee-table. Không đổi tên kỹ thuật khi dịch nhãn. lookup là gợi ý ánh xạ. vocabularyId còn trống tới khi chủ nội dung xác nhận. Thẻ từ có IPA, câu mẫu và MP3 chỉ áp dụng cho nội dung cũ có sẵn. Xem [nguồn asset](ASSETS.md).

## Kiểm thử lại

Cài Python Playwright và Chromium để chạy ba bài trình duyệt sau khi build. Có thể đặt CHROMIUM thành đường dẫn executable. Chạy từng lệnh trong journey.

```sh
npm test
npm run build
python test/walk.py
python test/phase4.py
python test/transitions.py
```

walk.py giữ nguyên tuyến cũ. phase4.py kiểm tra tải lại từng bước, khôi phục JSON hỏng, lấy nước, nhập câu và gợi ý. transitions.py dùng esbuild đi kèm Vite để chạy riêng GameEngine, kiểm tra camera, bốn vòng ra vào, số tài nguyên và JavaScript heap sau GC, sau đó dispose scene. Bài cuối cần Chromium DevTools Protocol. Không có mã điều khiển test trong bản phát hành.

## Giới hạn

Một scene chứa cả nhà và phố. Các phòng phụ và hoạt ảnh còn ở mức procedural prototype. Chưa có mô hình GLB có rig, mô phỏng dây mềm, tìm đường động, streaming hoặc benchmark GPU thật. Collider xấp xỉ không bao phủ từng chi tiết trang trí. Dây và chi có thể cắt mép vật thể. Các bài test không chứng minh không có rò rỉ lâu dài, không đo bộ nhớ GPU. Các bộ đếm lấy mẫu khoảng 700 ms, số tam giác ước tính từ chỉ mục mesh đang hoạt động. Không tính dây dạng đường. Ready tính từ khởi tạo engine tới scene sẵn sàng, không bao gồm thời gian tải JS. Chưa xác nhận hiệu năng trên thiết bị di động. Không thay đổi backend hoặc quy tắc xác thực nhiệm vụ của máy chủ.
