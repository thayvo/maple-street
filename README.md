# Maple Street

A browser-based English adventure in a fictional US neighborhood. Walk Milo, explore a mossy rock, ask a barista for water and meet a neighbor. Built with Three.js, JavaScript, ASP.NET Core 10 and MySQL 8.4. Vietnamese UI with English conversations, IPA and 20 audio clips.

## Chạy nhanh

Cần Node.js 24 và npm. Sau khi tải repo, chạy trong thư mục gốc.

```sh
npm ci
npm run build
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Mở http://127.0.0.1:8080. Bản tĩnh lưu trong localStorage. Trên Windows có thể thay python3 bằng py.

## Chạy cả API và MySQL

Cần Docker và Compose V2. Tạo tệp .env ở thư mục gốc, đặt MAPLE_PASSWORD thành chuỗi ngẫu nhiên dài chỉ gồm chữ và số. Không đưa tệp này lên Git. Ví dụ tạo tệp mới trong Bash nếu máy có OpenSSL.

```sh
test -e .env || printf 'MAPLE_PASSWORD=%s\n' "$(openssl rand -hex 24)" > .env
docker compose up -d --build
docker compose ps
```

Truy cập http://127.0.0.1:8080. Mở sổ từ để kiểm tra dòng “Lưu với MySQL”. Tắt bằng `docker compose down`. Volume maple-data giữ tiến độ. Thay đổi mật khẩu trong .env sau khi khởi tạo volume không tự đổi mật khẩu trong MySQL.

## Chơi thử

- Đi bằng WASD, phím mũi tên hoặc nhấp mặt đường. Bản đồ cho phép đi bộ tự động. E tương tác, Esc đóng hộp thoại.
- Chọn Milo, đeo dây dắt, tìm rêu trên tảng đá bên trái cửa nhà. Đến gặp Mia, gõ “Could I have some water for my dog?”.
- Đi tiếp sang phải và nói với Sam “This is Milo.” Về nhà xanh, chọn bát xanh cạnh Milo trên sàn bếp và cho cún uống nước.
- Chọn chấm cam để ghi từ. Mở sổ để phát lại. Có thể chơi lại sau bước 6 và giữ từ đã học.

## Phạm vi

Bản mẫu dùng cảnh 3D nhìn từ góc cố định, nhân vật có tám hướng. Phố và bếp là hai cảnh, bếp dùng thao tác chọn đồ vật. Hội thoại dựa trên từ khóa và câu mẫu. Chưa có AI hội thoại tự do, ghi âm, tài khoản, đồng bộ đa thiết bị hoặc thế giới nhiều người chơi.

[Hướng dẫn phát triển](DEVELOPMENT.md) · [Hướng dẫn cho AI](AGENTS.md)

The source is public for review and collaboration. No distribution license has been selected for original project content. The build copies notices for Three.js, Lucide and Nunito into dist. Models are generated procedurally. Pronunciation clips are synthesized for this project.
