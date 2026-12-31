# Studi

Studi là web tự học tiếng Việt viết bằng Vite, React và TypeScript. Ứng dụng chạy trên hosting tĩnh. Học liệu, tiến độ, ghi chú và lịch ôn tập được lưu bằng IndexedDB.

Trong mục **Khóa học**, tìm bài theo tên, nội dung hoặc đoạn mã và lọc theo khóa. Tìm kiếm hỗ trợ tiếng Việt có dấu hoặc không dấu và hoạt động trên học liệu đã tải khi mất mạng. Các khối mã trong bài có nút **Sao chép mã**.

## Học liệu có sẵn

- **Flutter từ cơ bản đến thực chiến** gồm 10 chương, 30 bài, 60 câu hỏi và 60 thẻ ôn tập. Lộ trình đi từ Dart và Flutter UI đến dữ liệu, kiểm thử và phát hành. Chương cuối cung cấp mã đầy đủ, bài test và rubric cho đồ án Study Tasks.
- **Lập trình Android native với Kotlin và Jetpack Compose** gồm 8 chương, 24 bài, 48 câu hỏi và 48 thẻ ôn tập. Khóa học đi từ Android Studio và Kotlin đến Compose, ViewModel, Room, kiểm thử và phát hành. Đồ án Lịch học cá nhân có mã tham chiếu và tiêu chí nghiệm thu.
- **Lập trình iOS native với Swift và SwiftUI** gồm 8 chương, 24 bài, 48 câu hỏi và 48 thẻ ôn tập. Lộ trình có Xcode, concurrency, SwiftUI, SwiftData, kiểm thử và TestFlight. Đồ án Nhật ký học iOS có mã đầy đủ và bài test Swift Testing.
- **React Native thực chiến với Community CLI và TypeScript** gồm 8 chương, 24 bài, 48 câu hỏi và 48 thẻ ôn tập. Khóa dùng dự án native Android/iOS, có React Navigation, AsyncStorage, Codegen, Jest và lộ trình build để phát hành. Đồ án Nhật ký học React Native có mã đầy đủ và bộ test.
- **Tiếng Anh giao tiếp A1–A2** gồm 8 chương, 24 bài, 72 câu hỏi và 72 thẻ ôn tập. Mỗi bài có đoạn nghe tiếng Anh, lời thoại, bài luyện và phần giải thích tiếng Việt. Âm thanh dùng giọng tổng hợp Anh Mỹ từ [Piper LJSpeech](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_US/ljspeech/medium).
- **Forward Deployed Engineer chuyên sâu** gồm 36 tuần, 120 bài với 36 lab, 8 mốc đánh giá và 3 dự án. Nội dung đi từ discovery, tích hợp và vận hành doanh nghiệp đến đánh giá AI, triển khai, bàn giao và luyện phỏng vấn. Mỗi lab có bài nộp, tiêu chí đạt và phần đối chiếu. Xem [kế hoạch khóa FDE](docs/fde-course-plan.md) và [hướng dẫn bộ lab](labs/fde/README.md). Bộ lab dùng Node.js 24+ và dữ liệu giả lập.

## Chạy trên máy

Dùng Node.js 22.12 trở lên trong nhánh 22 hoặc Node.js 24 trở lên.

```sh
npm ci
npm run dev
```

Để kiểm tra chế độ PWA trên localhost, mở URL do lệnh preview in ra. Mở trang khi đang trực tuyến và chờ tải học liệu trước khi thử ngoại tuyến.

```sh
npm run build:ota
npm run build
npm run preview
```

## GitHub Pages

Mỗi lần đẩy lên `main`, [GitHub Actions](https://github.com/huynhvanhauvn/studi/actions/workflows/deploy.yml) đóng gói học liệu, build và xuất bản [Studi](https://huynhvanhauvn.github.io/studi/). Để chạy lại thủ công, mở **Actions → Deploy Studi to GitHub Pages → Run workflow** và chọn `main`. Trong **Settings → Pages**, giữ nguồn là **GitHub Actions**. Lệnh `npm run deploy` chỉ dành cho cách triển khai cũ qua nhánh `gh-pages`.

## Cập nhật học liệu

Xem [quy trình tạo từng bài hoặc chương bằng AI](docs/authoring.md) để tạo prompt ngắn, nhập Markdown, nối thêm ví dụ và kiểm tra trước khi ghi.

Chỉnh file trong `content/` và chạy `npm run build:ota`. Giữ nguyên ID của chương, bài, câu hỏi và thẻ nếu muốn giữ liên kết với dữ liệu học cũ. Tên file phải khớp với `packId` và ID bài phải duy nhất giữa các gói.

Mỗi file là một chương. Thêm `course` vào gói để chương xuất hiện trong danh mục khóa học, kể cả khi khóa mới có một chương. Tất cả chương của một khóa dùng cùng `course.id` và `course.title`. Mỗi chương dùng số `course.chapter` riêng, bắt đầu từ 1. Danh mục sắp xếp chương theo số này.

```json
{
  "packId": "dart-nang-cao-01",
  "title": "Chương 1 · Generics trong Dart",
  "course": {
    "id": "dart-nang-cao",
    "title": "Dart nâng cao",
    "chapter": 1
  },
  "lessons": []
}
```

Khi thêm một khóa khác, đặt `course.id` mới. Dùng các ID của bài đã phát hành để tiếp tục liên kết ghi chú và tiến độ sau khi đổi tên khóa hoặc sắp xếp lại chương.

Để thêm bài nghe, đặt MP3 ở `content/audio/<lessonId>.mp3` và khai báo `listening.audioFile` với đúng tên file. `listening.lines` chứa từng lượt lời dạng `{ "speaker": "Maya", "text": "Hello." }`. Build đóng gói MP3 cùng bài để người học nghe được ngoại tuyến.

Studi tự kiểm tra khi mở trang và có nút **Kiểm tra cập nhật**. Lần tải đầu tiên cài học liệu ngay. Khi có bản mới, chọn **Cập nhật** để áp dụng. Nếu bất kỳ gói nào sai định dạng hoặc sai SHA-256, dữ liệu học liệu đang dùng được giữ lại. Dữ liệu bài đã bị gỡ xuất hiện trong **Cài đặt** và vẫn có trong tệp sao lưu.

- [MCP local và quy trình duyệt thay đổi từ AI](docs/mcp.md)
