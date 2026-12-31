# Kế hoạch chuyên sâu Forward Deployed Engineer trên Studi

## Mục tiêu và đối tượng

**Forward Deployed Engineer (FDE) chuyên sâu** kéo dài **36 tuần, 12–14 giờ mỗi tuần**, tương đương **432–504 giờ**, với **120 bài, 36 lab, 3 dự án triển khai và 8 buổi đánh giá**. Giai đoạn nền tảng kéo dài 16 tuần. Hai giai đoạn tiếp theo đi sâu vào hệ thống doanh nghiệp, AI trong production và xử lý nhiều dự án khách hàng cùng lúc.

**Chuẩn đầu ra.** Tự chịu trách nhiệm từ discovery đến vận hành, ra quyết định dựa trên bằng chứng khi nhiều bên bất đồng, và để lại hệ thống mà khách hàng có thể tự tiếp quản. Kết quả được đánh giá bằng tài liệu, mã chạy được, số đo và cách xử lý khi đề bài thay đổi.

Chương trình dựa trên phần công việc giao nhau trong mô tả vai trò của Palantir, Databricks và OpenAI. Cả ba đều mô tả việc làm sát với đội khách hàng và trực tiếp xây dựng hệ thống. Trọng tâm kỹ thuật thay đổi theo đội, từ ứng dụng nghiệp vụ và tích hợp dữ liệu đến triển khai AI. Vì vậy, khóa có một luồng nghiệp vụ chạy hoàn chỉnh trước khi đánh giá AI như một phương án cải tiến. [Palantir FDSE](https://jobs.lever.co/palantir/7ea66860-ae93-4139-9388-b7284cb33f37), [Databricks FDE](https://www.databricks.com/company/careers/professional-services-operations/forward-deployed-engineer-8969769002), [OpenAI FDE](https://openai.com/careers/forward-deployed-engineer-paris-paris-france/)

Khóa dành cho người đã viết được một ứng dụng nhỏ. Bài chẩn đoán 90 phút yêu cầu đọc log, sửa lỗi trong một REST API, viết một truy vấn SQL và soạn tin nhắn cập nhật kỹ thuật ngắn. Nếu còn hổng Git, HTTP, SQL hoặc Docker, học thêm hai tuần dự bị với repo mẫu trước tuần 1. Phần dự bị nằm ngoài 36 tuần chính.

## Năng lực cần chứng minh khi kết thúc

1. Dẫn một buổi discovery và tóm tắt lại vấn đề đã được xác nhận, người sử dụng, người quyết định, số đo hiện tại và câu hỏi còn mở.
2. Chuyển yêu cầu mơ hồ thành phạm vi pilot, tiêu chí nghiệm thu, lịch bàn giao, trách nhiệm và cách xử lý thay đổi phạm vi.
3. Xây một luồng đầy đủ từ hệ thống khách hàng đến giao diện vận hành, có dữ liệu hợp lệ, phân quyền, kiểm thử và cơ chế xử lý lỗi.
4. Triển khai theo nhóm nhỏ, đọc số đo, tổ chức rollback và xử lý một sự cố mô phỏng dưới áp lực thời gian.
5. Hướng dẫn đội khách hàng tự vận hành, đo mức sử dụng, chứng minh tác động trong phạm vi dữ liệu đã quan sát, và chuyển bài học từ khách hàng thành đề xuất sản phẩm có bằng chứng.
6. Trình bày thiết kế và đánh đổi bằng tiếng Việt hoặc tiếng Anh trong bốn tình huống gồm discovery, cập nhật tiến độ, thông báo sự cố và demo bàn giao.

## Giai đoạn 1 · Nền tảng delivery, tuần 1–16

Mỗi tuần có từ ba đến sáu bài. Khung chính gồm một bài khái niệm, một bài làm mẫu và một bài thực hành độc lập. Các tuần 3, 5, 6, 17, 19, 21, 22, 29 và 30 có thêm tổng cộng 12 bài chuyên sâu trước lab. Dự kiến dành 3–4 giờ đọc và làm bài ngắn, 7–8 giờ làm lab, 2 giờ đối chiếu kết quả và sửa bài. Học viên giữ một hồ sơ quyết định xuyên suốt để giải thích lựa chọn khi điều kiện thay đổi.

| Tuần | Nội dung | Lab và đầu ra |
| --- | --- | --- |
| 1 | Vai trò FDE, vòng đời delivery, cách phối hợp với Sales, Product, Security, Support và kỹ thuật khách hàng | Đọc bàn giao từ Sales. Lập bản đồ người dùng, người bảo trợ, chủ hệ thống và người có quyền quyết định. Ghi các giả định chưa kiểm chứng. |
| 2 | Discovery, quan sát quy trình hiện tại, phân biệt yêu cầu với trở ngại thực tế | Phỏng vấn mô phỏng 30 phút. Nộp sơ đồ quy trình hiện tại, ba lỗi thường gặp và một vấn đề ưu tiên có thể đo. |
| 3 | Phạm vi, đường cơ sở, giá trị nghiệp vụ, pilot và quản lý thay đổi | Viết đề xuất một trang với phần đưa vào pilot, phần để sau, dữ liệu cần xin và tiêu chí go/no-go. Phản hồi một yêu cầu phát sinh bằng phương án thay thế có đánh đổi. |
| 4 | Kiến trúc theo ràng buộc, hợp đồng dữ liệu, trách nhiệm hệ thống và kế hoạch test | Nộp sơ đồ hệ thống, tài liệu quyết định kiến trúc (ADR), OpenAPI, bản đồ dữ liệu và danh sách rủi ro. Thực hiện review thiết kế trước khi mở rộng app. |
| 5 | Tích hợp API/webhook, pagination, rate limit, timeout, idempotency và thứ tự sự kiện | Nối hệ ticket giả lập. Chạy bộ replay có event trùng và đến muộn. Nộp integration test và đối chiếu kết quả nguồn–đích. |
| 6 | Chất lượng dữ liệu, ánh xạ trường, dữ liệu lỗi, backfill và reconciliation | Nhập CSV, gom bản ghi sai vào khu vực kiểm tra, chạy backfill và lập báo cáo bản ghi thiếu, trùng hoặc không khớp. |
| 7 | Luồng full-stack từ ticket đến hàng đợi xử lý, thay đổi UI theo phản hồi người dùng | Xây phiên bản chạy xuyên suốt. Demo thao tác thật trên dữ liệu mẫu. Sửa một điểm gây mất thời gian do người dùng mô phỏng phát hiện. |
| 8 | Phân quyền theo vai trò, cách ly tenant, tài khoản dịch vụ, audit và xử lý dữ liệu nhạy cảm | Kiểm thử quyền bằng fixture hai tenant. Nộp ma trận quyền, audit trail và danh sách dữ liệu được phép ghi log. Demo cho nhóm Security mô phỏng. |
| 9 | CI/CD, migration, cấu hình môi trường, kiểm thử nghiệm thu của người dùng (UAT) | Dựng staging, chạy suite CI, chuẩn bị checklist và phân công người duyệt. Chạy thử nâng cấp trên dữ liệu mẫu đã có từ bản trước. |
| 10 | Độ tin cậy, log/metric/trace, SLO, rollout theo nhóm nhỏ và rollback | Tạo dashboard vận hành. Chạy bản mới cho một nhóm nhỏ, đối chiếu với nhóm đối chứng và diễn tập quay lui theo ngưỡng đã đặt. [Google SRE Workbook về SLO](https://sre.google/workbook/implementing-slos/), [triển khai canary](https://sre.google/workbook/canarying-releases/) |
| 11 | Xử lý sự cố, điều phối stakeholder và trao đổi với khách hàng khi thiếu thông tin | Diễn tập hệ nguồn gián đoạn hoặc queue tăng. Nộp timeline, hai bản cập nhật khách hàng, biện pháp giảm tác động và postmortem có người phụ trách từng hành động. |
| 12 | AI áp dụng vào quy trình, phương án theo luật, retrieval có dẫn nguồn, đầu ra có cấu trúc và bước người duyệt | Xây một nhánh gợi ý tuyến xử lý ticket. Giữ luồng thủ công hoạt động khi model vắng mặt, lỗi hoặc kết quả không đủ tin cậy. |
| 13 | Thiết kế bộ đánh giá AI, phân nhóm lỗi theo tác động, chi phí, độ trễ và quyết định phát hành | So sánh AI và phương án theo luật trên cùng bộ dữ liệu giữ lại. Nộp phân tích lỗi, latency/cost và bản ghi quyết định tiếp tục hoặc tắt AI. [NIST AI RMF Playbook](https://airc.nist.gov/airmf-resources/playbook/) |
| 14 | Pilot, đo mức sử dụng, hỗ trợ rollout, training và bàn giao | Soạn hướng dẫn người dùng, kế hoạch tăng dần số người dùng, runbook, mô hình support và bảng người phụ trách. Cho người khác thử thực hiện một thao tác vận hành từ tài liệu. |
| 15 | Báo cáo tác động, feedback về sản phẩm, tái sử dụng tích hợp và viết case study | So sánh đường cơ sở với kết quả pilot mô phỏng; trình bày cỡ mẫu, điều kiện và sai lệch. Tách một connector hoặc checklist thành thành phần dùng lại. |
| 16 | Đánh giá độc lập và mô phỏng phỏng vấn FDE | Trình bày với stakeholder kỹ thuật và nghiệp vụ. Xử lý một thay đổi được công bố tại buổi đánh giá. Nộp repo tái lập được, hồ sơ bàn giao và case study. |

## Dự án 1 · Triển khai quy trình phân loại ticket

Công ty giả lập có hai nhóm vận hành, một helpdesk phát webhook và danh mục dịch vụ trong CSV. Ticket thường bị phân sai nhóm hoặc xử lý lại. Người bảo trợ đề nghị “dùng AI để giảm thời gian xử lý”, trong khi đội vận hành cần phát hiện ticket sai tuyến và có quyền sửa quyết định.

**Phạm vi đề xuất.** Nhận ticket → chuẩn hóa và kiểm dữ liệu → đề xuất hoặc gán tuyến theo chính sách → người vận hành duyệt/điều chỉnh → ghi lịch sử → đối chiếu kết quả với hệ nguồn. Bản nền dùng luật và hàng đợi thủ công. Nhánh AI đề xuất nhóm xử lý và lý do, chuyển sang hàng đợi thủ công khi thiếu căn cứ. Tình huống chỉ dùng dữ liệu tổng hợp, không cần tài khoản khách hàng thật.

**Môi trường chính.** TypeScript/Node.js, PostgreSQL, React và Docker Compose. Dùng dịch vụ helpdesk giả lập, tệp CSV lỗi có chủ đích, seed dữ liệu lặp lại được và adapter model có chế độ mô phỏng. CI chạy test và kiểm schema. Lab chính chạy cục bộ để có thể lặp lại mà không cần dịch vụ trả phí. Nhánh cloud staging là bài mở rộng và được đánh giá bằng cùng checklist.

**Các thay đổi cài vào đề bài.** Tuần 5 webhook gửi cùng ticket hai lần với thứ tự khác nhau. Tuần 8 xuất hiện tenant thứ hai. Tuần 11 helpdesk tạm ngừng, tích lũy backlog trước khi phục hồi. Tuần 16 nhà tài trợ yêu cầu rút ngắn thời gian pilot và thêm một nhóm sử dụng. Học viên phải đối chiếu dữ liệu, cập nhật rủi ro và giải thích thay đổi quy trình cùng thiết kế.

### Chỉ số và tiêu chí go/no-go

Các ngưỡng dưới đây là **đề xuất cho bài lab**. Học viên chốt lại trước pilot và ghi cách đo trong đề xuất tuần 3.

| Câu hỏi | Cách đo hoặc tiêu chí mẫu |
| --- | --- |
| Công việc có nhanh hơn không? | Trung vị thời gian từ lúc mở ticket đến khi xác nhận tuyến đầu tiên giảm tối thiểu 25% trên nhóm ticket đủ điều kiện. So với baseline cùng nhóm loại ticket, ghi số mẫu và cả p90. |
| Nghiệp vụ có giữ chất lượng không? | Tỷ lệ gán đúng trên bộ case gán nhãn độc lập đạt ít nhất 95% với loại ticket trong phạm vi. Tách tỷ lệ cần người duyệt và kết quả theo từng loại ticket. |
| Dữ liệu có đối chiếu được không? | Bộ replay trùng, đến muộn và retry ghi đúng số ticket, không tạo bản ghi nghiệp vụ lặp. Bản ghi chưa xử lý có trạng thái và có thể tìm lại. |
| Rollout có kiểm soát không? | Bộ kiểm thử cách ly tenant đạt; rollback được diễn tập trong 10 phút ở lab; người trực có thể nhận biết backlog từ dashboard và dùng runbook để xử lý. |
| Đội khách hàng có sử dụng được không? | Có người tiếp nhận đã xác nhận vai trò. Một người đóng vai operator hoàn tất ba thao tác cốt lõi từ tài liệu; báo cáo gồm số người đủ điều kiện và số thực sự dùng. |

So sánh riêng **thành công nghiệp vụ**, **độ tin cậy kỹ thuật** và **mức sử dụng**. Với AI, báo độ chính xác theo lát cắt, mức bao phủ, tỷ lệ chuyển thủ công và chi phí trên mỗi ticket xử lý được. Chọn kết quả từ bộ giữ lại; đánh dấu các con số mô phỏng trong portfolio. Một quyết định dừng mở rộng pilot hoặc không dùng AI có thể đạt điểm tối đa nếu có bằng chứng và phương án vận hành.

## Đánh giá dự án 1

Bốn lần review diễn ra ở tuần 4, 8, 11 và 16. Tài liệu mẫu có một hướng giải và một phương án thay thế với đánh đổi cụ thể. Làm bài trước khi xem lời giải. Khi có người hỗ trợ, mời họ đóng vai người vận hành, kỹ thuật khách hàng hoặc người duyệt triển khai. Khi học một mình, làm lại trên bộ fixture chưa xem trước và đối chiếu theo rubric.

| Nhóm năng lực | Điểm | Bằng chứng |
| --- | ---: | --- |
| Discovery, phạm vi và đo giá trị | 20 | Biên bản phỏng vấn, baseline, tiêu chí nghiệm thu, phản hồi thay đổi phạm vi. |
| Kiến trúc, tích hợp và chất lượng mã | 25 | Luồng hoạt động, ADR, hợp đồng dữ liệu, CI, test replay và cách ly tenant. |
| Vận hành và xử lý sự cố | 25 | Dashboard, ngưỡng rollout, bằng chứng rollback, runbook và postmortem. |
| Giao tiếp, adoption và bàn giao | 20 | Demo, cập nhật khách hàng, hướng dẫn sử dụng và xác nhận chủ sở hữu vận hành. |
| Phân tích đánh đổi và phản hồi sản phẩm | 10 | So sánh rule/AI, kết quả đánh giá, bài học và đề xuất dùng lại hoặc thay đổi sản phẩm. |

**Điều kiện đạt đề xuất.** Tối thiểu 80/100 và qua cả ba mục bắt buộc: cách ly dữ liệu giữa tenant, đối chiếu đúng dữ liệu khi replay, và rollback có bằng chứng. Nếu trượt một mục bắt buộc, sửa và chạy lại kịch bản. Quiz nhằm củng cố kiến thức. Điểm nghề dựa trên lab, buổi mô phỏng và bằng chứng bàn giao.

**Hồ sơ cuối khóa.** Một repo có thể dựng lại, một case study 2–3 trang, bản demo 8 phút và bộ tài liệu rút gọn gồm discovery brief, ADR, hợp đồng tích hợp, báo cáo kết quả, runbook, postmortem và handoff. Demo nên có một tình huống lỗi và hành động phục hồi, cùng phần giải thích ảnh hưởng đến người dùng.

## Ma trận năng lực FDE

Mỗi hàng có ba yêu cầu: hiểu khái niệm, tự thực hiện trong tình huống quen thuộc, và chứng minh quyết định khi một ràng buộc thay đổi. Tuần ghi trong bảng là khoảng luyện chính. Năng lực được kiểm tra lại trong các dự án sau.

| Nhóm năng lực | Kiến thức và kỹ năng cần học | Bằng chứng đạt | Tuần luyện chính |
| --- | --- | --- | --- |
| 1. Hiểu ngành và quy trình khách hàng | Quan sát người sử dụng, từ điển nghiệp vụ, dòng dữ liệu, quy tắc ngoại lệ, việc thủ công, lý do quy trình hiện tại tồn tại. Phân biệt người sử dụng, người chịu trách nhiệm và người duyệt. | Hai nhóm người dùng xác nhận sơ đồ quy trình và một ngoại lệ quan trọng. Học viên giải thích được nguyên nhân gốc bằng dữ liệu hoặc quan sát. | 1–3, 33 |
| 2. Discovery và định lượng giá trị | Phỏng vấn không dẫn dắt, kiểm giả định, phân nhóm người dùng, baseline, định nghĩa numerator/denominator, kịch bản phản chứng, kết quả khác nhau giữa các nhóm. | Bản đề xuất có chủ sở hữu chỉ số, cách lấy mẫu và điều kiện dừng. Trình bày được vì sao một số đo có thể tăng mà công việc vẫn không cải thiện. | 2–3, 14–15, 33 |
| 3. Phán đoán sản phẩm và thương mại | Đánh giá cơ hội trước bán, build/buy/configure, demo theo vai trò, khả năng tái sử dụng, phạm vi thực hiện, giả định chi phí, phụ thuộc hợp đồng và cách phản hồi yêu cầu ngoài phạm vi. | Viết hai lựa chọn có chi phí và rủi ro, thương lượng phạm vi và chuyển đúng vấn đề hợp đồng hoặc trách nhiệm pháp lý tới người có thẩm quyền. | 3–4, 15, 31, 33–34 |
| 4. Lãnh đạo triển khai và giao tiếp | Kế hoạch theo mốc, đường găng, nhật ký quyết định/rủi ro, trách nhiệm rõ, quản lý phụ thuộc, xử lý bất đồng và báo sớm tin xấu. Viết tiếng Anh cho người kỹ thuật và người nghiệp vụ. | Dẫn cuộc họp có bất đồng, xác nhận quyết định và người phụ trách. Viết cập nhật tiến độ, thông báo sự cố và tóm tắt điều hành bằng thông tin nhất quán. | 1–4, 11, 27, 33, 36 |
| 5. Nền kỹ thuật và chẩn đoán | TypeScript, Python để xử lý dữ liệu và eval, SQL, Linux/shell, Git, cấu trúc dữ liệu và chi phí thuật toán, process/memory/I/O, HTTP, DNS, TLS ở mức tích hợp và quan sát. Đọc tài liệu và hệ thống chưa quen. | Đọc một repo mới, tái hiện lỗi từ log và trace, viết test bắt hồi quy, giải thích lựa chọn query hoặc cấu trúc dữ liệu bằng số đo. | Dự bị, 4–7, 17, 19, 25 |
| 6. Kỹ thuật ứng dụng | API contract, validation, trạng thái UI, luồng phê duyệt, accessibility, cấu hình theo khách hàng, migration, feature flags, code review, tài liệu và thiết kế để đội khác bảo trì. | Hoàn thành luồng full-stack dễ dùng, được người vận hành nghiệm thu bằng bàn phím và với dữ liệu lỗi. Một kỹ sư khác chỉnh một tính năng mà không cần tác giả giải thích lại. | 4–9, 18, 23, 34 |
| 7. Tích hợp và hệ phân tán | API, webhook, file, luồng batch/stream, retry/backoff, rate limit, schema evolution, ordering, idempotency, backpressure, queue lỗi và replay có kiểm soát. | Tích hợp nguồn cũ; xử lý đúng dữ liệu trùng, đến muộn và gián đoạn; chứng minh nguồn–đích khớp sau replay. | 5–6, 18–20 |
| 8. Kỹ thuật dữ liệu và phân tích | Mô hình hóa, ETL/ELT, incremental load, CDC, backfill, data contract, lineage, freshness, kiểm chất lượng, truy vấn, chỉ số và loại sai lệch khi đo. | Dò được đường đi của một chỉ số tới dữ liệu gốc. Viết kiểm tra freshness, đầy đủ và trùng lặp; chuyển đổi nguồn mà số liệu vẫn đối chiếu được. | 6, 15, 19–20, 33 |
| 9. Kiến trúc và triển khai doanh nghiệp | Cân nhắc SaaS, tenant riêng, mạng riêng và hệ thống tại chỗ; ranh giới tin cậy; cloud, container, hạ tầng dưới dạng mã, cấu hình nhiều môi trường, bản sao lưu, khôi phục và tương thích nâng cấp. | Giải thích phương án phù hợp chi phí và ràng buộc dữ liệu; triển khai bằng cấu hình tái lập; diễn tập khôi phục khi một dịch vụ hoặc môi trường gặp lỗi. | 4, 9–10, 17, 22–24, 26 |
| 10. Định danh, bảo mật, quyền riêng tư và quản trị | Tích hợp SSO/OIDC; đọc yêu cầu SAML và SCIM; quản lý cấp/thu hồi tài khoản, quyền tối thiểu, tài khoản dịch vụ, secrets, audit, cách ly tenant, phân loại/lưu giữ/xóa dữ liệu, kiểm soát phụ thuộc và thu thập bằng chứng. | Dùng thư viện và nhà cung cấp định danh chuẩn. Kiểm tra thu hồi quyền và ranh giới tenant bằng tài khoản thử. Nộp hồ sơ bằng chứng để Security, GRC và pháp lý xem xét. | 8, 20–23, 26, 29–30 |
| 11. Chất lượng và phát hành | Unit, integration, contract, E2E, UAT, kiểm tra tương thích, kiểm tải, migration, versioning, CI/CD, rollout theo nhóm nhỏ, rollback và tiêu chí chặn phát hành. | Pipeline chặn một hồi quy, rehearsal có migration và rollback, UAT ký nhận theo tiêu chí nghiệp vụ. | 5, 7–10, 18, 23–26 |
| 12. Vận hành và độ tin cậy | SLI/SLO, logs/metrics/traces, cảnh báo theo tác động, capacity, on-call, incident command, liên lạc khi sự cố, backup/restore, RTO/RPO, hậu kiểm và theo dõi hành động. | Phát hiện suy giảm qua dashboard, giảm tác động, phục hồi và đối chiếu dữ liệu; gửi thông báo đúng đối tượng và chỉ rõ điều đã hoặc chưa xác minh. | 10–11, 24–27, 36 |
| 13. AI/ML ứng dụng và thiết kế quy trình | Chọn luật, tìm kiếm, mô hình phân loại hoặc LLM; grounding và trích nguồn; extraction, phân loại, đề xuất; schema đầu ra, tác vụ có công cụ, người duyệt, đường thoát và giới hạn tính tự động. | So sánh ít nhất hai phương án trên cùng workflow. AI đi qua điểm kiểm soát phù hợp khi đề xuất hành động có hệ quả; hệ thống có thể chuyển về luồng thủ công. | 12, 28–30 |
| 14. Đánh giá, vận hành và kinh tế của AI | Tập phát triển và tập giữ lại, gán nhãn, precision/recall, phân tích theo lát cắt, tỷ lệ từ chối/trợ giúp, eval hồi quy, phiên bản prompt/model/dữ liệu, drift, latency và chi phí trên công việc hoàn tất. | Đưa ra quyết định phát hành hoặc dừng kèm bộ test tái lập, phân tích lỗi, khoảng bất định và quy trình theo dõi sau rollout. | 13, 28–32 |
| 15. Adoption, hỗ trợ và chuyển giao | Thiết kế pilot, onboarding, tài liệu và workshop, thay đổi quy trình, cơ chế góp ý, quyền sở hữu sau go-live, support/escalation, tài liệu khôi phục và theo dõi tác động. | Đội khách hàng mô phỏng tự chạy ba thao tác, xử lý một lỗi và biết khi nào cần gọi hỗ trợ. Có báo cáo sử dụng theo vai trò và vấn đề chưa giải quyết. | 14–16, 26–27, 32–34 |
| 16. Kinh tế vận hành và mở rộng | TCO, ngân sách, chi phí theo tenant hoặc giao dịch, dự báo tải, đơn vị giá trị, vận hành quá tải, giới hạn chi phí, margin ở mức dự án, ưu tiên khi có nhiều khách hàng. | Nộp mô hình chi phí kèm giả định, phân tích độ nhạy, điều kiện cảnh báo và đề xuất chọn giữa tăng tài nguyên, tối ưu hoặc giảm phạm vi. | 3, 25, 31, 33 |
| 17. Productization và ảnh hưởng nội bộ | Tách cấu hình với mã riêng, connector dùng lại, versioning và tài liệu nâng cấp, feedback có bằng chứng, phối hợp Product/Engineering/GTM, mentoring và đồng thuận không dựa vào quyền lực cấp bậc. | Gom bài học từ hai khách hàng thành một đề xuất sản phẩm. Đội khác cài được connector hoặc tái lập quy trình từ tài liệu. | 15, 32–34, 36 |
| 18. Phán đoán nghề nghiệp | Quyền quyết định, chia sẻ thông tin đúng phạm vi, nhận biết xung đột mục tiêu và rủi ro, biết khi nào cần người chuyên trách, ghi rõ giới hạn của số đo, báo sự cố trung thực và bảo vệ quyết định trước hội đồng. | Xử lý một yêu cầu có ràng buộc mâu thuẫn mà vẫn giữ dữ liệu, cam kết, bằng chứng và quyết định có thể truy vết. | Xuyên suốt, 27, 33–36 |

Phần thực hành tham chiếu các tiêu chuẩn và tài liệu phù hợp với nhiệm vụ: định danh doanh nghiệp, phát triển phần mềm an toàn, khả năng tiếp cận, quan sát hệ thống, đo delivery và quản trị chi phí. Khóa luyện cách tích hợp theo tiêu chuẩn và phối hợp với chuyên gia phụ trách từng lĩnh vực. [OpenID Connect Core](https://openid.net/specs/openid-connect-core-1_0.html), [SCIM](https://www.rfc-editor.org/rfc/rfc7644.html), [NIST SSDF](https://csrc.nist.gov/pubs/sp/800/218/final), [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [OpenTelemetry](https://opentelemetry.io/docs/concepts/signals/), [DORA](https://dora.dev/guides/dora-metrics/), [FinOps Unit Economics](https://www.finops.org/framework/capabilities/unit-economics/)

## Giai đoạn 2 · Hệ thống doanh nghiệp, tuần 17–26

Dự án thứ hai mô phỏng **tích hợp tồn kho và đơn hàng cho công ty có nhiều kho**. Một nguồn gửi sự kiện, một nguồn xuất file theo lô và mỗi kho có quy tắc xử lý ngoại lệ. Học viên phải chuyển từ hệ cũ sang bản mới, xây quy trình đối chiếu, diễn tập đảo chiều và bàn giao để đội khách hàng tự chạy.

| Tuần | Chủ đề | Lab và bằng chứng |
| --- | --- | --- |
| 17 | Onboarding hệ thống lạ, chẩn đoán runtime và kiến trúc triển khai | Tái hiện lỗi xuyên API–worker–DB bằng log/trace. Nộp sơ đồ cấu trúc đang chạy và phương án cho hai môi trường có giới hạn kết nối khác nhau. |
| 18 | Thay đổi API và schema tương thích, tích hợp hệ cũ | Cài adapter cho API và file; chạy contract test với hai phiên bản nguồn; giữ workflow khi một nguồn chưa nâng cấp. |
| 19 | Mô hình dữ liệu tồn kho, CDC, backfill và hiệu năng SQL | Chạy backfill có thể tiếp tục sau gián đoạn; đo truy vấn trên dữ liệu mở rộng; giải thích độ trễ và sai lệch được chấp nhận. |
| 20 | Đối chiếu, chuyển nguồn và cutover | Chạy song song hai nguồn, đối chiếu theo kho và thời điểm, chuẩn bị kế hoạch chuyển cùng điều kiện hủy. Review số liệu với người chủ quy trình. |
| 21 | SSO, tổ chức nhiều tenant và vòng đời cấp quyền | Tích hợp nhà cung cấp danh tính thử, khai báo ma trận quyền, kiểm thu hồi quyền khi một người chuyển vai trò hoặc rời tổ chức. |
| 22 | Triển khai mạng riêng, hạ tầng tái lập và ranh giới trách nhiệm | Dựng môi trường thứ hai từ cấu hình. Nối một nguồn được phê duyệt qua mạng riêng mô phỏng. Lập ma trận dữ liệu và quy trình thay đổi cấu hình của khách hàng. |
| 23 | Hồ sơ sẵn sàng sản xuất, chuỗi cung ứng phần mềm, chất lượng và accessibility | Tạo manifest phụ thuộc và bằng chứng CI, kiểm luồng chủ yếu bằng bàn phím, chuẩn bị gói bằng chứng cho Security và UAT. |
| 24 | Khôi phục, backup và kế hoạch liên tục kinh doanh | Khôi phục snapshot trong môi trường thử, ghi RTO/RPO thực đo, đối chiếu dữ liệu và nêu phần nghiệp vụ cần thực hiện lại. |
| 25 | Capacity, khống chế tải, chất lượng dịch vụ và chi phí | Chạy tải mô phỏng gấp ba, theo dõi hàng đợi, đo độ trễ và chi phí mỗi đơn; đề xuất điểm tăng tài nguyên hoặc giảm luồng xử lý. |
| 26 | Review readiness, vận hành chung với khách hàng và bàn giao | Khách hàng mô phỏng yêu cầu hoãn cutover. Học viên đưa quyết định có bằng chứng, xử lý yêu cầu trì hoãn và cho người khác phục hồi một workflow bằng runbook. |

## Giai đoạn 3 · AI production và lãnh đạo nhiều dự án, tuần 27–36

Dự án thứ ba mô phỏng **trợ lý tra cứu chính sách và xử lý hồ sơ nội bộ**. Tài liệu có phiên bản, quyền truy cập khác nhau và thông tin mâu thuẫn. Phương án đầu có tìm kiếm và quy trình thủ công. Thử nghiệm AI phải chứng minh cải thiện ở một tác vụ cụ thể và có đường chuyển tiếp cho người xử lý. Trong giai đoạn này, học viên đồng thời nhận một sự cố từ khách hàng của dự án 2 để luyện phân bổ thời gian và nguồn lực.

| Tuần | Chủ đề | Lab và bằng chứng |
| --- | --- | --- |
| 27 | Điều phối sự cố đa nhóm, truyền thông và ưu tiên nhiều khách hàng | Xử lý một sự cố đang diễn ra khi một pilot khác sắp tới hạn. Nộp nhật ký quyết định, kế hoạch thay thế và cập nhật riêng cho kỹ thuật, vận hành và người bảo trợ. |
| 28 | Lựa chọn bài toán AI/ML, baseline và thiết kế bộ đánh giá | Định nghĩa “trả lời có ích”, chuẩn hóa dữ liệu gán nhãn, chia tập phát triển/giữ lại, chọn thước đo theo tác động của sai sót. |
| 29 | Retrieval, tài liệu có phiên bản và quyền truy cập theo nguồn | Xây đường tra cứu có thông tin nguồn và ngày hiệu lực. Test kết quả với tài liệu cũ, tài liệu thiếu và dữ liệu nằm ngoài quyền của người dùng thử. |
| 30 | Đầu ra cấu trúc, công cụ có quyền giới hạn và người phê duyệt | Dựng tác vụ gợi ý theo schema, giới hạn quyền đúng trách nhiệm, yêu cầu phê duyệt trước hành động có hệ quả. Kiểm fallback khi thiếu nguồn hoặc adapter lỗi. |
| 31 | Độ trễ, chi phí, chất lượng và phiên bản model | Chạy so sánh hai cấu hình và baseline trên cùng tập test. Báo quality/coverage theo lát cắt, p95, chi phí trên công việc hoàn tất và con số cần theo dõi sau go-live. |
| 32 | Phát hành AI, giám sát trôi chất lượng và vòng phản hồi | Chạy chế độ quan sát, review mẫu một cách có kiểm soát, giám sát khác biệt theo nhóm, diễn tập tắt tính năng và phục hồi quy trình thủ công. |
| 33 | Kinh tế triển khai, phản hồi với lãnh đạo và áp lực thương mại | Trình bày TCO, dự báo tải, mức sử dụng và giá trị thu được. Thương lượng lại khi một bên muốn mở rộng cho mọi tenant trước khi đủ bằng chứng. |
| 34 | Productization, cải tiến nội bộ và mentoring | Tách connector hoặc workflow dùng lại. Viết hướng dẫn cho đội thứ hai, review một đề xuất junior và nộp product brief dựa trên bằng chứng từ các dự án. |
| 35 | Chuyên sâu theo vai trò và học hệ thống mới | Chọn một nhánh chuyên sâu bên dưới. Trong thời gian giới hạn, đọc tài liệu mới, dựng một lát cắt chạy được và ghi rõ phần cần chuyên gia phối hợp. |
| 36 | Đánh giá tổng hợp và mô phỏng phỏng vấn FDE | Dẫn discovery ngắn, giải thích thiết kế, debug khi có dữ liệu mới, trình bày tác động và bàn giao. Xử lý một thay đổi chưa được báo trước cùng hội đồng đánh giá. |

### Nhánh chuyên sâu và sự khác nhau theo ngành

Tuần 35 chọn một nhánh để chứng minh độ sâu. Các nhánh khác có case ngắn để luyện trao đổi với chuyên gia đối tác. Ba dự án chính đã bao phủ ứng dụng, dữ liệu, platform và AI ở mức triển khai.

| Nhánh | Phạm vi đi sâu | Đầu ra |
| --- | --- | --- |
| AI/LLM ứng dụng | Evals có người đánh giá, chất lượng retrieval, phê duyệt công cụ, trace và quản lý thay đổi model. | Gói đánh giá độc lập và báo cáo quyết định rollout. |
| Data và analytics | Tích hợp warehouse, CDC, lineage, chất lượng dữ liệu, định nghĩa chỉ số thống nhất và backfill quy mô lớn. | Pipeline giả lập với data contract, lộ trình migration và báo cáo đối chiếu. |
| Cloud/platform doanh nghiệp | Hạ tầng dưới dạng mã, mạng riêng, môi trường khách hàng tự quản, bàn giao on-call và khôi phục. | Bản triển khai tái lập và bằng chứng recovery. |
| Ứng dụng nghiệp vụ | Quy trình phức tạp, nhiều vai trò, audit, accessibility, migration và onboarding người dùng. | Luồng giao diện có UAT và quan sát người dùng. |
| Triển khai trong ngành có yêu cầu quản trị cao | Phân loại dữ liệu, ranh giới quyền quyết định, lưu giữ bằng chứng, quy trình phê duyệt và làm việc với chuyên gia nghiệp vụ, Security, GRC và pháp lý. | Hồ sơ giả lập ghi rõ câu hỏi phải xác minh, bên duyệt và những bằng chứng có thể cung cấp. |

Tình huống luân phiên giữa vận hành nội bộ, logistics và tổ chức có dữ liệu hạn chế. Học viên luyện xây từ điển ngành, hỏi đúng người và dùng tiêu chí của môi trường đó. Các fixture đều là dữ liệu tổng hợp.

## Chuẩn đánh giá cuối khóa

- **Mức 1 — Giải thích được.** Mô tả đúng mục đích, khả năng và giới hạn của một phương án.
- **Mức 2 — Làm theo mẫu.** Hoàn thành lab có chỉ dẫn và sửa được lỗi đã hướng dẫn.
- **Mức 3 — Làm độc lập.** Tự chốt yêu cầu, chọn phương án, sản xuất bằng chứng và xử lý lỗi thông thường trên một tình huống mới.
- **Mức 4 — Dẫn dắt dưới ràng buộc thay đổi.** Bảo vệ đánh đổi, dẫn xử lý sự cố hoặc thương lượng lại, phục hồi có bằng chứng và giúp đội khác tự làm tiếp.

**Ngưỡng tốt nghiệp đề xuất.** Đạt ít nhất mức 3 ở cả 18 nhóm năng lực và mức 4 ở ít nhất năm nhóm, trong đó phải có một nhóm về khách hàng/giao tiếp, một nhóm kỹ thuật triển khai và một nhóm vận hành. Đạt tối thiểu 80/100 ở đánh giá tổng hợp cuối khóa. Các mục cách ly dữ liệu, đối chiếu sau replay, khôi phục/rollback và đường chuyển người xử lý khi AI lỗi phải đạt riêng. Một demo thuyết phục không bù được lỗi ở các mục bắt buộc.

**Tám review có bằng chứng.** Tuần 4 review discovery và thiết kế. Tuần 8 review luồng chạy và quyền. Tuần 11 diễn tập sự cố. Tuần 16 chuyển giao dự án 1. Tuần 20 đối chiếu và quyết định cutover. Tuần 26 bàn giao dự án 2. Tuần 32 review quyết định AI. Tuần 36 bảo vệ hồ sơ và xử lý điều kiện mới. Quyết định được chấm theo thông tin có ở thời điểm xử lý và kết quả quan sát sau đó.

**Từ bài lab đến kinh nghiệm nghề.** Sau khóa, đề xuất 4–8 tuần tham gia một pilot có giám sát trong nhóm nội bộ, dự án cộng đồng hoặc môi trường thực hành có chủ quy trình thật. Chốt phạm vi, quyền dữ liệu, người duyệt và người hỗ trợ trước. Lưu bằng chứng về một lần discovery, một lần release và một lần bàn giao. Portfolio ghi rõ đâu là dự án mô phỏng và đâu là tác động được đo trong môi trường thật.

## Kế hoạch xây khóa trên Studi

| Đợt | Nội dung | Điều kiện xuất bản |
| --- | --- | --- |
| 1 | Tuần 1–4, bài chẩn đoán, hồ sơ khách hàng, brief và lab mẫu | Một người đọc thử có thể chạy lab từ repo sạch, tra rubric và hiểu đầy đủ đề mà không cần người soạn giải thích thêm. |
| 2 | Tuần 5–8, mock helpdesk, fixture dữ liệu lỗi và luồng đầu tiên | Test trùng/đến muộn, nhóm kiểm quyền và quy trình đối chiếu có kết quả tái lập. |
| 3 | Tuần 9–16, rollout, incident, nhánh AI đầu tiên và bàn giao dự án 1 | Có bộ kiểm thu hồi/rollback, rubric, dữ liệu giữ lại, bài mẫu và bộ handoff hoàn chỉnh. |
| 4 | Tuần 17–26, doanh nghiệp, dữ liệu, định danh, cloud và khôi phục | Hai cấu hình môi trường chạy được; kịch bản cutover và recovery đã diễn tập; kiểm tài liệu từ góc người tiếp nhận. |
| 5 | Tuần 27–32, Evals, AI production và xử lý nhiều khách hàng | Có baseline và bộ test giữ lại; review quyền truy cập, ngưỡng chuyển thủ công, quyết định rollout và bài incident lặp lại được. |
| 6 | Tuần 33–36, productization, nhánh sâu, bài đánh giá và portfolio | Hội đồng mô phỏng có kịch bản độc lập, ma trận 18 nhóm có đủ bài để chứng minh, và hồ sơ mẫu đánh dấu rõ số liệu mô phỏng. |

Mỗi bài trên Studi có mục tiêu, tình huống, ví dụ đã kiểm tra, bài tập, câu hỏi, thẻ ôn và checklist bài nộp. Repo lab gồm máy chủ giả lập, seed, fixture lỗi, test harness, starter và các checkpoint lời giải. Học viên đọc học liệu ngoại tuyến và chạy phần cốt lõi trên máy cá nhân. Mẫu discovery, cập nhật tiến độ, thông báo sự cố, memo lãnh đạo và handoff có bản tiếng Anh.

Phần biên soạn ưu tiên **bằng chứng nghề** trước số lượng bài: repo chạy lại được, dữ liệu khó, tình huống mơ hồ và rubric nhất quán. Một bài có thể xuất bản khi đề và bản mẫu đã được chạy, chấm thử và chỉnh từ phản hồi.
