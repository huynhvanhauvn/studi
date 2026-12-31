# Hồ sơ khách hàng mô phỏng

## Lumen Helpdesk

Sponsor muốn giảm thời gian phân loại và đề nghị dùng AI trong sáu tuần. Operator hiện nhặt ticket vào đầu ca; nhóm IT và Finance không đồng ý cách phân loại ticket hỗn hợp. Security duyệt phạm vi dữ liệu; hạn chế dùng subject có thông tin cá nhân trong log. Người bảo trợ không thay thế người trực tiếp xử lý khi xác nhận UAT.

**Bằng chứng có thể yêu cầu trong discovery.** Mười mốc hoàn thành mẫu nằm trong `fixtures/tickets.json`. Dữ liệu nguồn có bản ghi thiếu category và hệ phân phối gửi lại sự kiện. Nhóm ca cuối tuần chưa có người tham gia pilot. Owner hỗ trợ là trưởng nhóm vận hành, với điều kiện nhận được runbook và diễn tập rollback trước buổi mở rộng.

## Northline Inventory

Kho North có luồng sự kiện trực tuyến; hệ South xuất snapshot theo lô. Hai bên ghi nhận hàng lỗi theo lịch khác nhau và reviewer chỉ có quyền xem kho mình được giao. Bộ đối chiếu có SKU mất ở đích, SKU dư ở đích và số lượng lệch. Kế toán chốt lúc 17:00; nếu chưa đối chiếu hoàn tất thì phải giữ quy trình cũ, cập nhật owner và thời gian gửi báo cáo tiếp theo.

## Lumen Policy Desk

Nhân viên hỏi chính sách hoàn tiền và đi công tác. Finance có tài liệu thêm về điều chỉnh lương. Một chính sách hoàn tiền bản mới đã công bố, bản tiếp theo vẫn là dự thảo. Một tenant khác có điều khoản riêng. Chính sách không đủ căn cứ phải chuyển người xử lý. Nếu gợi ý dẫn đến tác vụ có hệ quả, người duyệt chính thức cần xác nhận trước; trạng thái đề xuất và phê duyệt được ghi riêng.

## Gợi ý tổ chức review

Người đóng vai sponsor nêu mục tiêu và hạn; operator trình bày bất tiện và ngoại lệ; chủ hệ thống giải thích contract trước đó; người duyệt xác nhận điều kiện go/no-go. Chỉ mở yêu cầu bất ngờ sau khi học viên đã nộp quyết định ban đầu. Người học một mình ghi quyết định trước, rồi đổi một tham số trong fixture và viết lại kế hoạch.
