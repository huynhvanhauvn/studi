# MCP local của Studi

Mở Cài đặt → MCP & AI Agents trên bản chạy bằng Vite dev hoặc preview tại 127.0.0.1. Bản web tĩnh không chạy máy chủ MCP. Khi chuyển máy, chạy npm ci và npm run build:ota để chuẩn bị dữ liệu.

## Kết nối

Codex đã đăng ký máy chủ studi trên máy phát triển. Nếu phiên hiện tại chưa thấy công cụ, mở lại Codex và tạo cuộc trò chuyện mới. Dùng `codex mcp get studi` để xem cấu hình. Khi chuyển thư mục, đăng ký lại từ thư mục gốc dự án.

```bash
codex mcp add studi -- "$(command -v node)" "$PWD/scripts/mcp.mjs"
```

Với ứng dụng hỗ trợ mcpServers, sao chép JSON trong Cài đặt rồi ghép khóa studi vào danh sách máy chủ hiện có. Ứng dụng tự khởi chạy Node qua stdio, không cần API key để vận hành MCP. Chỉ cấu hình cho ứng dụng bạn tin tưởng. Cấu hình Codex có phạm vi toàn máy cho tài khoản hiện tại. Dùng `codex mcp remove studi` để gỡ.

## Thử trước khi sửa

- “Dùng MCP studi liệt kê khóa học, sau đó chỉ đọc đề cương tuần 05 của FDE.”
- “Lấy mục lục fde-05-l01. Đọc riêng mục có tiêu đề về Inbox Pattern. Viết lại mục đó kèm ví dụ và tạo bản chờ duyệt, giữ nguyên quiz, thẻ và lời giải.”
- “Đọc lịch sử xuất bản của fde-05 và tạo bản chờ khôi phục bài fde-05-l01 về trước thay đổi gần nhất.”

## Quy trình ghi

1. Dùng list_courses, get_course_outline, get_chapter hoặc get_lesson_outline. Lấy revision của chương làm base. Số mục là number từ get_lesson_outline, bao gồm cả tiêu đề con.
2. Đọc get_section trước khi gọi update_section. Thay trọn mục gồm tiêu đề cùng cấp và mọi mục con. Với update_lesson chỉ gửi các trường cần sửa trong patch. Nếu gửi mảng quiz hoặc thẻ, toàn bộ mảng tương ứng sẽ được thay thế. Có thể dùng update_quiz hoặc update_flashcard để sửa theo ID.
3. Gửi preview=true để kiểm tra mà không lưu. Bỏ preview để tạo bản chờ. Dùng preview_changes kèm ID để xem. Mỗi bản chờ dựa trên một phiên bản của cả chương. Hoàn tất một thay đổi trước khi tạo thay đổi tiếp theo trong cùng chương. Nếu phiên bản đã đổi, đọc lại và tạo bản mới.
4. Mặc định người dùng xem và duyệt ở Cài đặt. Chế độ cho phép AI xuất bản trực tiếp vẫn yêu cầu agent gọi publish_content với ID bản chờ. Chế độ chỉ đọc chặn tạo bản chờ và xuất bản qua MCP. Quyền này dùng chung cho mọi kết nối MCP, không hạn chế quyền truy cập tệp của ứng dụng khác.
5. Studi lưu bản trước và sau, kiểm tra cấu trúc, đóng gói OTA và cập nhật web khi có bản mới. Rời màn hình Biên soạn để nhận cập nhật. Nếu cần, dùng Kiểm tra cập nhật. Việc kiểm tra cấu trúc không xác minh tính đúng của nội dung.
6. Trong Lịch sử xuất bản có thể tạo bản chờ khôi phục toàn chương. Kiểm tra kỹ vì các bài khác trong chương cũng sẽ quay về phiên bản trước. Dùng rollback_lesson để chỉ khôi phục một bài. Không có thao tác tự động xóa chương mới.

## Dữ liệu riêng tư

Bản nháp, quyền, lịch sử xuất bản và bản sao dữ liệu học tập nằm trong .studi-local/ của dự án, không nằm trong bản build web. Giữ thư mục này khi sao lưu dự án. Đây là các tệp cục bộ không mã hóa. Lịch sử chỉ bao gồm thay đổi được xuất bản qua quy trình MCP.

Mặc định tiến độ và ghi chú nằm trong IndexedDB. Chia sẻ một bản sao thủ công trong Cài đặt nếu muốn agent đọc. Phải chọn riêng ghi chú. Lặp lại thao tác để cập nhật hoặc xóa bản chia sẻ để ngừng cấp quyền đọc bản sao. Các ứng dụng AI có thể chuyển dữ liệu đã đọc đến dịch vụ bên ngoài. get_weak_topics trả các kết quả quiz chưa đạt toàn bộ điểm. get_due_flashcards chỉ xét các thẻ đã có lịch ôn.

## Streamable HTTP tùy chọn

Chỉ khởi chạy nếu ứng dụng không dùng stdio. Trong terminal riêng, tạo token ngẫu nhiên, chép vào clipboard trên macOS và chạy máy chủ.

```bash
export STUDI_MCP_TOKEN="$(openssl rand -hex 32)"
printf '%s' "$STUDI_MCP_TOKEN" | pbcopy
npm run mcp:http
```

Dùng URL http://127.0.0.1:4198/mcp và header Authorization với giá trị Bearer theo sau bằng khoảng trắng và token. Máy chủ chỉ nhận POST cục bộ từ client không gửi Origin. Không chia sẻ token trong chat. Dừng bằng Ctrl+C và chạy `unset STUDI_MCP_TOKEN`. Tạo token mới cho phiên sau.

## Kiểm tra

Chạy `npm run test:mcp` để kiểm tra với thư mục dữ liệu tạm và MCP client qua stdio. Chạy `npm run build` để kiểm tra TypeScript và build PWA.
