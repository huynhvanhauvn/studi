# Soạn học liệu theo từng phần

## Dùng màn hình Biên soạn

Chọn khóa, chương hoặc một bài. Chọn **Bổ sung vào cuối bài**, **Thay nội dung bài đã chọn** hoặc **Thêm bài mới vào chương**. Điền yêu cầu cụ thể, sao chép prompt rồi dán Markdown AI trả về để xem trước. Khi bản nháp đúng, bấm **Nhập**. Nếu chỉ có một phần của chương, bản xem trước ghi rõ số bài sẽ nhập.

Mở **Nhận trực tiếp từ AI** để chọn một trong hai cách.

- **Agent có quyền gọi HTTP trên cùng máy**. Mở hộp nhận và sao chép prompt kèm địa chỉ nhận cho agent. Giữ tab mở. Mã nhận chỉ dùng một lần, có hiệu lực 15 phút. Agent gửi Markdown dạng văn bản qua POST với mã trong header Authorization. Chỉ chia sẻ prompt này với agent bạn tin cậy.
- **API tương thích Chat Completions**. Điền URL đầy đủ, model và khóa nếu cần. Trình duyệt gửi prompt tới URL bạn nhập. Máy chủ cần cho phép truy cập từ trang Studi. Khóa được xóa khỏi ô sau lần gửi. Chi phí phụ thuộc dịch vụ bạn chọn.

Mặc định hệ thống dừng ở bản xem trước. Bật **Tự nhập** trước khi gửi để ghi ngay khi định dạng hợp lệ. Khi sửa hoặc bổ sung, thiếu ID bài nào trong phạm vi đã chọn thì hệ thống giữ bản nháp để bạn kiểm tra. Khi thêm bài mới, số lượng theo bản AI trả về. Bạn vẫn cần kiểm tra tính chính xác của nội dung.

Trên Vite chạy ở localhost hoặc 127.0.0.1, màn hình ghi rõ khi có thể lưu vào dự án. Studi cập nhật JSON nguồn và đóng gói lại học liệu. Trên hosting tĩnh, dữ liệu lưu trong trình duyệt hiện tại và bản OTA thay đổi cùng chương có thể thay thế nội dung này.

## Dùng dòng lệnh

Chạy lệnh tại thư mục gốc Studi. Các lệnh này chạy cục bộ và không gọi API AI. Chỉ gửi cho AI phần prompt bạn chọn. Lưu bản nháp ngoài thư mục content, ví dụ trong /tmp hoặc thư mục soạn thảo riêng.

## Làm sâu bài đã có

Lệnh đầu tạo prompt cho một bài. Bỏ ID bài ở cuối để lấy prompt cho cả chương. Có thể liệt kê vài ID cách nhau bằng dấu cách.

~~~sh
npm run --silent author -- prompt fde-05 fde-05-l01 > /tmp/prompt.txt
npm run --silent author -- prompt fde-05 > /tmp/chapter-prompt.txt
~~~

Gửi một trong hai tệp cho AI. Prompt gồm mục tiêu, tên và thứ tự bài. Thêm vài dòng về dữ liệu, phiên bản công nghệ, quy ước tên hoặc các kết quả bắt buộc nếu cần. Với lab đang có, gửi kèm đề và điều kiện đạt nếu viết lại để giữ khớp lời giải. Lưu phần trả về vào /tmp/draft.md.

~~~sh
npm run author -- import fde-05 /tmp/draft.md --update
npm run author -- import fde-05 /tmp/draft.md --update --write
npm run build:ota
~~~

Lệnh đầu chỉ kiểm tra. Lệnh thứ hai thay tiêu đề và toàn bộ thân của các ID có trong bản nháp. Bài khác, thứ tự, audio, mô tả, số phút, quiz, thẻ và lời giải hiện có được giữ khi không gửi trường bổ sung. ID bài giữ nguyên nên tiến độ và ghi chú cũ vẫn liên kết. Đối chiếu lại quiz và lời giải nếu đổi nội dung. Lưu bản sao chương trước khi thay thân bài để có thể quay lại.

## Chỉ bổ sung một phần

Dùng prompt ngắn dưới đây để thêm ví dụ vào bài 1 tuần 5. Chỉ cần gửi thêm đoạn liên quan khi ví dụ phụ thuộc vào mã hoặc dữ liệu có sẵn.

~~~text
Viết đúng một mục Markdown bằng tiếng Việt cho kỹ sư đã biết HTTP.
Dòng đầu giữ nguyên:
@lesson fde-05-l01 Hợp đồng tiếp nhận sự kiện
Sau đó viết ## Ví dụ mất phản hồi sau khi commit
Dùng một event ID, hai lần gửi, bảng trạng thái trước/sau, lỗi thường gặp và cách kiểm.
Chỉ gửi phần bổ sung, không bọc toàn bộ câu trả lời trong khối mã.
~~~

~~~sh
npm run author -- import fde-05 /tmp/draft.md --append
npm run author -- import fde-05 /tmp/draft.md --append --write
npm run build:ota
~~~

Chế độ nối thêm kiểm tên bài, chặn phần đã có nguyên văn và bảo vệ lời giải hiện tại.

## Tạo khóa hoặc chương mới

Soạn khung một lần. Mỗi bài có ID cố định, mục tiêu đo được và sản phẩm phải làm ra. Giữ phần chung ngắn gồm đối tượng, điều kiện đầu vào, dự án xuyên suốt, stack và thuật ngữ. Mỗi lần chỉ gửi khung các bài đang viết và một câu tóm tắt đầu ra bài trước.

Lưu thông tin chương dưới tên /tmp/meta.json. Các chương sau dùng cùng ID và tên khóa, tăng số chapter và đặt ID chương mới khi chạy lệnh.

~~~json
{
  "course": {"id":"sql-practice","title":"SQL thực hành","chapter":1},
  "title":"Chương 1 · Truy vấn báo cáo",
  "description":"Lập báo cáo đơn hàng cho cửa hàng mẫu."
}
~~~

Mẫu prompt dùng lại cho AI. Sửa phần chủ đề và danh sách @lesson, giữ một dòng cho một bài hoặc nhiều dòng cho cả chương.

~~~text
Viết bằng tiếng Việt cho người đã biết SELECT. Dùng PostgreSQL với bảng orders(id, status, amount). Chỉ trả Markdown, không bọc toàn bộ trong khối mã.
Mỗi bài bắt đầu bằng chính dòng @lesson tương ứng. Viết mục tiêu, cơ chế, ví dụ từ dữ liệu mẫu đến kết quả, lỗi dễ mắc và cách phát hiện, bài tự làm và tiêu chí đạt. Giải thích vì sao chọn cách giải. Không lặp kiến thức của bài trước. Đánh dấu số liệu giả lập.
Sau thân bài có thể thêm @solution trên dòng riêng rồi viết lời giải Markdown. Cuối bài thêm quiz và thẻ theo mẫu, mỗi dòng là một mảng JSON, đáp án tính từ 0. ID quiz/thẻ duy nhất trong bài.
@quiz ["q1","Câu hỏi?",["A","B","C"],1,"Giải thích vì sao B đúng"]
@card ["fc1","Câu hỏi gợi nhớ","Đáp án"]
Các bài cần viết:
@lesson sql-01-l01 Lọc đơn đã thanh toán
@lesson sql-01-l02 Tổng doanh thu theo trạng thái
~~~

Lưu kết quả vào /tmp/draft.md. Ví dụ một bản nháp tối giản hợp lệ như sau.

~~~markdown
@lesson sql-01-l01 Lọc đơn đã thanh toán
## Kiểm tra điều kiện
Với ba đơn có trạng thái paid, pending và paid, truy vấn phải trả về hai dòng.

```sql
SELECT id FROM orders WHERE status = 'paid';
```

## Tự làm
Sửa truy vấn để lấy đơn đang chờ.
@solution
Dùng điều kiện `status = 'pending'`. Dữ liệu mẫu có một dòng khớp.
@quiz ["q1","Mệnh đề nào lọc dòng trước khi nhóm?",["WHERE","ORDER BY"],0,"WHERE áp dụng điều kiện trên từng dòng."]
@card ["fc1","Giá trị chuỗi trong SQL dùng dấu gì?","Dấu nháy đơn."]
~~~

~~~sh
npm run author -- import sql-01 /tmp/draft.md --create /tmp/meta.json
npm run author -- import sql-01 /tmp/draft.md --create /tmp/meta.json --write
npm run build:ota
~~~

Để thêm bài mới vào cuối chương đã có, bỏ cả hai đối số --create và đường dẫn metadata. Mặc định lệnh từ chối ID đã có. Khi sửa bài, chỉ gửi quiz hoặc thẻ mới có ID mới. Muốn sửa quiz hoặc thẻ cũ, chỉnh đúng mục trong JSON của chương. Các dòng chỉ thị phải bắt đầu ở cột đầu tiên, ngoài khối mã. Chương trình kiểm cấu trúc và ID, bạn cần chạy ví dụ và kiểm nội dung chuyên môn. Khi dùng bản preview tĩnh, chạy thêm npm run build rồi mở Studi và chọn Kiểm tra cập nhật.

## Phân bổ chi phí

- Dùng một bài cho chủ đề khó hoặc có code dài. Chia theo mục nếu AI bị ngắt giữa bài. Dùng cả chương cho các bài ngắn cùng ví dụ để giảm số lần gửi bối cảnh.
- Dùng công cụ cục bộ kiểm định dạng. Nếu có lỗi, chỉ gửi thông báo lỗi cùng dòng bị lỗi để sửa.
- So chi phí trên bài đạt yêu cầu. Ghi token đầu vào, đầu ra và số lần phải sửa của hai bài thử. Ưu tiên mô hình mạnh cho quyết định kỹ thuật khó và kiểm chứng phần rủi ro. Có thể dùng mô hình rẻ hơn cho biến thể câu hỏi và thẻ.
