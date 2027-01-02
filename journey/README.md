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
- Mũi tên chỉ hướng thẳng tới mục tiêu. Đi vòng hàng rào và xe. Tải lại giữ bước, từ và khóa hoàn thành, đặt nhân vật về trong nhà. Khi tải lại ở bước 4 cần ra phố và đi vào lại.
- Xem [hợp đồng đề xuất](CONTRACT.md) và [ID](ids.json). Không đồng bộ tài khoản. Không ghi lên mapleV1, mapleStudyV1 hoặc maple.charts.v1.

## Kiểm thử

Sau build, nếu đã cài Python Playwright và Chromium, chạy `python test/walk.py`. Có thể đặt CHROMIUM thành đường dẫn executable. Test tự phục vụ dist trên loopback, dùng hồ sơ tạm. Bài test phụ thuộc bố trí HUD và tuyến đi bộ hiện tại.

- Mốc d3948e4 chạy được trong Chromium. npm ci, npm run build, node catalog-test.mjs thành công. smoke.sh và account-smoke.sh không kết nối được API tại cổng 8080. Chưa kiểm thử .NET, MySQL hoặc tài khoản.
- Bản thử đạt npm ci, npm run build, 3 kiểm thử Node và Playwright 640 × 360. Kiểm tra sự kiện playing của Dog và Moss, IPA, từ chối No water, câu gõ tay với Mia, gợi ý với Sam, 6/6, tải lại, chơi lại, giữ sổ và dữ liệu khách mẫu. Không đánh giá chất lượng âm thanh bằng tai.
- Kiểm tra riêng chọn Milo bằng chuột, lùi tới tường sau, đổi camera và kéo xoay. Chưa kiểm tra mọi góc va chạm, thiết bị cảm ứng thật hoặc chơi lâu.
- Mẫu trong nhà đứng yên, stage 2, 1280 × 720, Chromium headless 158.0.8127.0, Linux AMD EPYC 9V74, ANGLE Vulkan SwiftShader, WebGL2, tắt MSAA. 30 khoảng requestAnimationFrame trong 5,8664 giây, khoảng 5,11 FPS. Đây là máy dựng hình bằng phần mềm. Chưa xác nhận 60 FPS desktop hay 30 FPS mobile. Vite cảnh báo gói JS chính 1,45 MB (373 kB gzip). Cần đo trên GPU thật và tách gói trước phát hành.
- Các phòng còn thiếu gồm phòng ngủ, phòng tắm, garage. Sân sau chưa hoàn thiện. Chưa có animation cửa, navmesh, vật lý nâng cao, hệ thống streaming, nội thất GLB, minimap hoặc kiểm thử rò rỉ dài hạn. Milo đi theo vệt di chuyển, dây có thể cắt qua góc. Đối tượng và NPC là mô hình thử.
