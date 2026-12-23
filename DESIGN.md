# HaoPak · Nghiệp vụ và dữ liệu

## Nền tảng chặng 04

Next.js chuyển tiếp /api đến NestJS. POST /register tạo user và workspace trong một lần ghi, tùy chọn seed 12 phòng. POST /login kiểm tra mật khẩu scrypt với salt riêng. Cookie HttpOnly SameSite=Strict chứa mã phiên ngẫu nhiên. Database giữ bản băm mã phiên và hạn 24 giờ. POST /logout thu hồi phiên hiện tại. Mọi thao tác ghi yêu cầu JSON và đúng Origin local.

GET /rooms lấy workspace từ phiên. POST /rooms nhận create, occupy hoặc collect. Máy chủ tự xác định workspace. Mã phòng chuẩn hóa theo workspace. Cập nhật kiểm tra id, workspace và version trong cùng câu lệnh ghi để chặn thu trùng từ bản cũ. Nếu gặp 409 do dữ liệu đã thay đổi, tải lại trang rồi đối chiếu trước khi thu tiếp.

Bốn bảng đang chạy là users, workspaces, sessions, demo_rooms. Xem prisma/schema.prisma và migration 0001_foundation. demo_rooms giữ dữ liệu một kỳ để dùng lại giao diện chặng 03. Khi sang chặng 05–08 cần tách phòng, đợt thuê, hóa đơn và phiếu thu, bảo toàn dữ liệu đang có. Chưa có sổ giao dịch chi tiết.

## Quy tắc giao diện

Chủ trọ là người vận hành. Chưa có nhân viên, hoa hồng hoặc gói cước trong phạm vi sản phẩm. Bốn màn hình đọc cùng danh sách Room gồm code, floor, name, rent, paid. Đây là mô hình tạm của bản mẫu. Giá và số đã thu tính bằng đồng nguyên.

| Màn hình | Quy tắc hiện tại |
|---|---|
| Tổng quan | Lấp đầy = phòng có tên khách / tổng phòng. Tiến độ thu = tổng đã thu / tổng giá thuê phòng có khách. Khi chưa phát sinh tiền thuê thì hiển thị 0%. Liệt kê tối đa năm khoản nợ lớn nhất. |
| Phòng thuê | Mã duy nhất trong nhà, bỏ khoảng trắng hai đầu và không phân biệt hoa thường. Tầng 1–100, giá từ 1 đến 999.999.999 đồng là giới hạn của form thử. Phòng mới trống và chưa tính nợ. |
| Khách thuê | Nhập tên trên phòng trống để nhận phòng. Mỗi phòng có một người đứng tên. Tạm tính trọn tháng, chưa ghi ngày vào, dịch vụ hay cọc. |
| Công nợ | Phòng có khách còn nợ bằng giá thuê trừ số đã thu. Mỗi lần thu lớn hơn 0 và tối đa bằng dư nợ. Thanh toán đủ loại phòng khỏi danh sách nợ. Chưa lưu lịch sử từng phiếu thu. |

## Thiết kế đích

Next.js gọi API NestJS. Hiện dùng một API và PostgreSQL qua Prisma. Tách module khi bổ sung nghiệp vụ. Mỗi module chịu trách nhiệm quy tắc của mình. Việc chốt hóa đơn, ghi thu và phân bổ phải nhất quán trong giao dịch database. Tác vụ gửi tin và xuất PDF chạy sau khi giao dịch thành công. Chưa cần Redis hay worker ở bản thử.

[schema.dbml](schema.dbml) là đề xuất 46 bảng cho toàn lộ trình, chưa phải migration. Mở bằng trình đọc DBML hoặc tra tên bảng trong tệp. Mỗi bảng có id UUID, created_at và ghi chú. Cột ref chỉ bảng đích. Các quy tắc bên dưới cần được triển khai và kiểm thử ở chặng tương ứng.

| Nhóm | Bảng và quan hệ cần hiểu |
|---|---|
| Chủ trọ | users → workspaces → properties. Một workspace thuộc một chủ. Truy vấn và ghi dữ liệu phải kiểm tra chủ sở hữu cả khi tham chiếu qua nhiều bảng. sessions, audit_logs và files phục vụ vận hành. |
| Nhà và giá | properties chứa rooms, nhóm bằng floors và room_types. services định nghĩa đơn vị tính. rates theo hiệu lực, ưu tiên đợt thuê → phòng → loại phòng → nhà. Giá 0 là miễn, thiếu giá thì kế thừa. room_charges giữ phụ phí. master_leases lưu chi phí thuê lại. |
| Khách và hợp đồng | tenants → tenancies → stays → rooms. Mỗi lần chuyển phòng tạo khoảng ở mới trong cùng đợt thuê. Không cho hai khoảng ở cùng phòng giao nhau. reservations giữ chỗ, deposit_entries theo dõi cọc. documents lưu phiên bản hợp đồng, phụ lục, thanh lý và bàn giao. |
| Hóa đơn | meters → readings. Một stay có nhiều invoices, mỗi hóa đơn có invoice_lines lưu số lượng, đơn giá, định mức và quy tắc chia ngày tại lúc lập. Cùng kỳ có thể tách tiền thuê và điện nước. Không tính trùng khoản đã lập gộp. |
| Tiền | bank_events chống lặp theo tích hợp và mã giao dịch. payments nối invoices qua allocations. Một phiếu thu có thể trả nhiều hóa đơn và ngược lại. cash_entries chỉ phản ánh mỗi lần chuyển tiền thực một lần. |
| Vận hành mở rộng | incidents theo phòng, listings nối appointments, reminder_rules nối messages. notifications phục vụ chủ trọ. articles và feedback là phần nội dung tùy chọn. |

### Từ dữ liệu mẫu sang database

- code và floor tách thành rooms.code và floors.label. Đặt khóa duy nhất theo nhà và mã phòng chuẩn hóa. name chuyển sang tenants.full_name, sau đó tạo đợt thuê và khoảng ở.
- rent trở thành giá có hiệu lực và được chụp lại vào dòng hóa đơn khi lập. paid được tính từ các phân bổ còn hiệu lực. Không tự tạo lịch sử phiếu thu từ một số tổng mẫu.
- Cọc và trả trước là hai số dư khác nhau. Ví dụ thu 1.200.000 cho nợ 1.000.000 thì phân bổ 1.000.000 và còn 200.000 trả trước. Không tăng cọc. Khi hoàn cọc chỉ ghi chi phần thực trả.
- Cần chốt cách chia ngày theo tháng lịch hoặc 30 ngày, ngày tính khi chuyển phòng, quy tắc làm tròn và cách điều chỉnh hóa đơn đã thanh toán trước chặng tính tiền. Không tự nhập dữ liệu demo vào hệ thống thật.

## Các chặng tiếp theo

| Chặng | Kết quả cần kiểm tra |
|---|---|
| 04 · Chờ duyệt | NestJS, PostgreSQL, Prisma, migration, seed giả lập và đăng nhập local. Hai chủ không xem được dữ liệu của nhau. |
| 05 · Nhà và dịch vụ | Tạo nhiều nhà, tầng, phòng và biểu giá. Cùng mã phòng dùng được ở hai nhà khác nhau. |
| 06 · Khách và hợp đồng | Nhận, chuyển, trả phòng, quản lý cọc. Không mất lịch sử khi đổi phòng. |
| 07 · Điện nước và hóa đơn | Chốt chỉ số, tính phí và lập hóa đơn theo kỳ. Chạy lại không lập trùng. |
| 08 · Thu chi | Phân bổ thu một phần, thu dư, đảo phiếu, đối chiếu sổ quỹ. |
| 09 · Báo cáo | Báo cáo kỳ, nhà và xuất file đối chiếu được với chứng từ. |
| 10 · Vận hành | Theo dõi sự cố, đăng phòng và nhận lịch hẹn. |
| 11 · Tích hợp | Thử đối soát và nhắc nợ bằng môi trường thử trước khi dùng dịch vụ thật. |

