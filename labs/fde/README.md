# Studi FDE Workbench

Bộ thực hành cho ba dự án của khóa FDE, dùng TypeScript, React và PostgreSQL cục bộ nhúng qua PGlite. Yêu cầu Node.js 24+. Dữ liệu và vai trò đều giả lập. API chỉ lắng nghe trên loopback; tham số vai trên giao diện minh họa ranh giới dữ liệu của bài lab. Bản triển khai doanh nghiệp sử dụng nhà cung cấp định danh thực và cấu hình quyền được duyệt.

```sh
npm ci
npm test
npm run lab -- tickets
npm run lab -- metrics
npm run lab -- stock
npm run lab -- policy
```

Mở hai terminal và chạy `npm run api` cùng `npm run web`. Mở địa chỉ do Vite in ra. Dữ liệu chuyển tuyến từ giao diện được giữ trong `.fde-db/`. Các lệnh `npm run lab` và test tạo PostgreSQL in-memory riêng để có thể chạy lại bài. `npm run build` tạo giao diện tĩnh; giao diện cần API workbench để hiển thị dữ liệu.

Để chạy môi trường thứ hai, dùng `STUDI_FDE_API_PORT=4180 STUDI_FDE_DB_PATH=.fde-db-staging npm run api` và `STUDI_FDE_API_PORT=4180 npm run web -- --port 5180`. Kiểm tra `http://127.0.0.1:4180/api/health` và mở Vite ở cổng 5180 để xác nhận luồng nghiệp vụ.

Khi diễn tập khôi phục, dừng API trước khi sao chép thư mục dữ liệu thử sang bản sao. Giữ bản sao gốc riêng, chép dữ liệu cần khôi phục vào thư mục mới rồi khởi động API với `STUDI_FDE_DB_PATH` trỏ đến thư mục đó. Xác nhận kết quả từ UI hoặc API trước khi tính thời gian khôi phục.

| Dự án | Fixture | Mã chính |
| --- | --- | --- |
| Phân luồng ticket | `fixtures/tickets.json` | `src/tickets.ts` |
| Tồn kho nhiều kho | `fixtures/stock.json` | `src/stock.ts` |
| Trợ lý chính sách | `fixtures/policies.json` | `src/policies.ts` |

`docs/field-briefs.md` có kịch bản khách hàng. `docs/delivery-notes.md` có template bài nộp. Hãy sao chép fixture sang bản riêng trước khi tạo tình huống mới. Bộ đánh giá chính sách dùng một adapter từ khóa xác định để mọi người lặp lại được; số liệu không đại diện cho LLM production. Với Docker, `docker compose up postgres` cung cấp một PostgreSQL 17 riêng ở cổng 5449 để tập tải schema, backup và recovery. Workbench vẫn dùng PostgreSQL nhúng để các lab chính có thể chạy khi không có Docker.

Làm lab trên một bản sao. Viết test hoặc lưu output tái lập và điền phần ghi chú quyết định. Tuần học trên Studi nêu yêu cầu cụ thể và có phần đối chiếu mở sau khi làm.
