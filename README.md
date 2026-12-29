# Hai app học tiếng Đức cho người Việt

| App | Nội dung | Địa chỉ | Mã nguồn |
| --- | --- | --- | --- |
| **Tiếng Đức A2** | 13 bài A2, 2 đề thi thử | https://congvipkthd.github.io/deutsch-a2-viet/ | `app-a2/` |
| **Igel Deutsch** | A2 (13 bài), B1 (12 bài), B2 (12 bài), mỗi trình độ 2 đề thi thử | https://congvipkthd.github.io/deutsch-a2-viet/igel/ | `src/`, `test/`, `ios/` |

Hai app độc lập: tiến độ (`deA2.v1` và `igel.v1`), bộ nhớ ngoại tuyến (`app-…`, `amthanh` và `igel-…`, `amthanh-igel`) và biểu tượng đều riêng. Không đổi các tên này, nếu không người dùng mất tiến độ. Lần mở đầu trên cùng trình duyệt, Igel Deutsch chép tiến độ A2 có sẵn sang; giữa hai biểu tượng trên màn hình chính iPhone thì chuyển bằng mã sao lưu trong mục **Tiến độ**.

Cài lên iPhone: xem video https://congvipkthd.github.io/deutsch-a2-viet/cai-app/. Cả hai app chạy không cần mạng sau khi tải xong bài nghe.

## Cấu trúc

| Thư mục | Nội dung |
| --- | --- |
| `app-a2` | Toàn bộ mã nguồn, nội dung và kiểm thử của app Tiếng Đức A2 |
| `src/noidung` | Igel: bài học, bản dịch và đề thi |
| `src/noidung/tratu.txt` | Igel: nghĩa các từ trong bài đọc, dùng khi chạm vào từ |
| `src/web` | Igel: giao diện và chức năng (JavaScript thuần), hình vẽ ở `art.js` |
| `src/amthanh` | Igel: giọng đọc và mã tạo giọng đọc |
| `docs` | Bản đã đóng gói của app A2, GitHub Pages phục vụ thư mục này; `docs/igel` là Igel Deutsch |
| `test` | Igel: kiểm thử; `haiApp.js` kiểm tra hai app không đụng nhau |

## Đóng gói và kiểm thử

```sh
node app-a2/src/build.js                           # app A2: tạo lại docs/ (không đụng docs/igel)
node src/build.js                                  # Igel: tạo lại docs/igel/
NODE_PATH=$(npm root -g) node test/manHinh.js      # mọi màn hình trên 11 cỡ máy, màu trên iOS cũ
node test/suaLoi.js                                # độ chính xác của bộ sửa lỗi
NODE_PATH=$(npm root -g) node test/chayThu.js      # chạy thử toàn app, cần Playwright và Chrome
NODE_PATH=$(npm root -g) node test/capDo.js B1     # (hoặc B2) mọi bài và đề thi của một trình độ
NODE_PATH=$(npm root -g) node test/troChoi.js      # 5 trò chơi và 185 màn trên bản đồ
```

`src/amthanh/jobs.js` và `gen.py` chỉ cần khi đổi câu tiếng Đức có giọng đọc. Chúng dùng `sherpa-onnx<2`, `ffmpeg` và các giọng Piper đặt trong `~/tts/dl`.

## Nguồn

- Đề thi thử là đề tự soạn theo cấu trúc Goethe-Zertifikat A2, B1 và B2, không phải đề của Goethe-Institut.
- Giọng đọc tạo bằng Piper: `thorsten` (CC0), `kerstin` (CC0), `karlsson` (dữ liệu M-AILABS).
- Phông chữ Be Vietnam Pro, giấy phép OFL (`src/web/fonts/OFL.txt`).
