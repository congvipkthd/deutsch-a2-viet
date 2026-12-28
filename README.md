# Igel Deutsch

App học tiếng Đức cho người Việt theo cấu trúc Goethe. Có ba trình độ: A2 (13 bài), B1 (12 bài) và B2 (12 bài). Mỗi bài có 6 chặng, 4 kỹ năng, sửa lỗi có giải thích và bài kiểm tra; mỗi trình độ có 2 đề thi thử theo cấu trúc Goethe. App chạy trên iPhone và dùng được khi không có mạng.

**Mở app:** https://congvipkthd.github.io/deutsch-a2-viet/

## Cài lên iPhone

Xem video hướng dẫn: https://congvipkthd.github.io/deutsch-a2-viet/cai-app/

1. Mở link trên bằng Safari.
2. Bấm **Chia sẻ**, chọn **Thêm vào MH chính**.
3. Mở app từ biểu tượng mới khi còn mạng và chờ thanh tải bài nghe chạy hết (khoảng 25 MB). Từ đó app chạy không cần mạng.

Tiến độ lưu trên máy. Vào **Tiến độ** để lấy mã sao lưu.

## Cấu trúc

| Thư mục | Nội dung |
| --- | --- |
| `src/noidung` | Bài học, bản dịch và đề thi |
| `src/noidung/tratu.txt` | Nghĩa các từ trong bài đọc, dùng khi chạm vào từ |
| `src/web/art.js` | Hình vẽ SVG: nhím Igo, biểu tượng, chặng học |
| `src/web` | Giao diện và chức năng (JavaScript thuần) |
| `src/amthanh` | Giọng đọc và mã tạo giọng đọc |
| `src/cai-app` | Trang xem video hướng dẫn cài (không nằm trong phần tải về của app) |
| `docs` | Bản đã đóng gói, GitHub Pages phục vụ thư mục này |
| `test` | Kiểm thử |

## Đóng gói và kiểm thử

```sh
node src/build.js                                  # tạo lại docs/
node test/suaLoi.js                                # độ chính xác của bộ sửa lỗi
NODE_PATH=$(npm root -g) node test/chayThu.js      # chạy thử toàn app, cần Playwright và Chrome
NODE_PATH=$(npm root -g) node test/capDo.js B1       # (hoặc B2) mọi bài và đề thi của một trình độ
```

`src/amthanh/jobs.js` và `gen.py` chỉ cần khi đổi câu tiếng Đức có giọng đọc. Chúng dùng `sherpa-onnx<2`, `ffmpeg` và các giọng Piper đặt trong `~/tts/dl`.

## Nguồn

- Đề thi thử là đề tự soạn theo cấu trúc Goethe-Zertifikat A2, B1 và B2, không phải đề của Goethe-Institut.
- Giọng đọc tạo bằng Piper: `thorsten` (CC0), `kerstin` (CC0), `karlsson` (dữ liệu M-AILABS).
- Phông chữ Be Vietnam Pro, giấy phép OFL (`src/web/fonts/OFL.txt`).
