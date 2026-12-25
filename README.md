# Tiếng Đức A2

App học tiếng Đức A2 cho người Việt: 13 bài học, 4 kỹ năng, sửa lỗi có giải thích, kiểm tra sau mỗi bài và 2 đề thi thử theo cấu trúc Goethe A2. App chạy trên iPhone và Android, dùng được khi không có mạng.

**Mở app:** https://congvipkthd.github.io/deutsch-a2-viet/

## Cài lên iPhone

Xem video hướng dẫn: https://congvipkthd.github.io/deutsch-a2-viet/cai-app/

1. Mở link trên bằng Safari.
2. Bấm **Chia sẻ**, chọn **Thêm vào MH chính**.
3. Mở app từ biểu tượng mới khi còn mạng và chờ thanh tải bài nghe chạy hết (khoảng 25 MB). Từ đó app chạy không cần mạng.

## Cài lên Android

Cài bằng tệp APK (Android 8 trở lên). Bài học và âm thanh nằm sẵn trong tệp, nên app chạy không cần mạng ngay từ lần mở đầu.

1. Mở tệp `TiengDucA2.apk` trên điện thoại.
2. Nếu máy hỏi, cho phép ứng dụng vừa mở tệp được cài app từ nguồn này.
3. Bấm **Cài đặt**, rồi mở app **Đức A2**.

## Tiến độ

Tiến độ lưu trên máy. Vào **Tiến độ** để lấy mã sao lưu.

## Cấu trúc

| Thư mục | Nội dung |
| --- | --- |
| `src/noidung` | Bài học, bản dịch và đề thi |
| `src/web` | Giao diện và chức năng (JavaScript thuần) |
| `src/amthanh` | Giọng đọc và mã tạo giọng đọc |
| `src/cai-app` | Trang xem video hướng dẫn cài (không nằm trong phần tải về của app) |
| `android` | Vỏ Android, đọc `docs` từ trong APK |
| `docs` | Bản đã đóng gói, GitHub Pages phục vụ thư mục này |
| `test` | Kiểm thử |

## Đóng gói và kiểm thử

```sh
node src/build.js                                  # tạo lại docs/
node test/suaLoi.js                                # độ chính xác của bộ sửa lỗi
NODE_PATH=$(npm root -g) node test/chayThu.js      # chạy thử toàn app, cần Playwright và Chrome
```

### Tạo APK

Chạy `node src/build.js` trước, tăng `versionCode` trong `android/app/build.gradle`, rồi:

```sh
cd android && ./gradlew assembleRelease   # cần JDK 17+ và Android SDK 36
```

Khóa ký nằm ngoài kho mã, khai báo trong `android/khoa-ky.properties`. Bản cập nhật phải ký bằng đúng khóa cũ thì máy mới cài đè và giữ tiến độ.

`src/amthanh/jobs.js` và `gen.py` chỉ cần khi đổi câu tiếng Đức có giọng đọc. Chúng dùng `sherpa-onnx<2`, `ffmpeg` và các giọng Piper đặt trong `~/tts/dl`.

## Nguồn

- Đề thi thử là đề tự soạn theo cấu trúc Goethe-Zertifikat A2, không phải đề của Goethe-Institut.
- Giọng đọc tạo bằng Piper: `thorsten` (CC0), `kerstin` (CC0), `karlsson` (dữ liệu M-AILABS).
- Phông chữ Be Vietnam Pro, giấy phép OFL (`src/web/fonts/OFL.txt`).
