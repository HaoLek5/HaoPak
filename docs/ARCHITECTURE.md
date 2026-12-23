# HaoPak · Kiến trúc 0.4.1

Monorepo pnpm, điều phối tác vụ bằng Turborepo. Web và API chạy ở hai tiến trình. Backend NestJS là một ứng dụng chia module. Chưa vận hành worker, hàng đợi hay dịch vụ ngoài.

| Thư mục | Trách nhiệm |
|---|---|
| apps/web/src/app | Next.js App Router. Nhóm (auth) có /login, /register. Nhóm (dashboard) có /rooms, /dashboard, /tenants, /debts. Trang gốc đổi hash cũ sang URL mới. |
| apps/web/src/features | Account xử lý form xác thực. RoomView trình bày bốn góc nhìn trên cùng tập phòng. useRooms quản lý truy vấn và trạng thái. RoomGrid và RoomDialog xử lý sơ đồ và thao tác phòng. |
| apps/web/src/components/layout và lib | Sidebar chứa ánh xạ điều hướng. http.ts gọi API cùng nguồn qua /api. |
| apps/api/src | main.ts khởi động, giới hạn Origin khi ghi. AppModule nối AuthModule và RoomsModule với PrismaService. |
| packages/contracts | Kiểu Snapshot, Room, Change, Credentials và schema Zod. Không nhập Prisma vào web. |
| packages/database | Xuất Prisma Client và dữ liệu mẫu. prisma/ chứa schema và migration thực thi. |
| packages/config | Cấu hình TypeScript nền cho Node.js. Next.js dùng cấu hình riêng. |
| tests | Kiểm thử tích hợp HTTP và E2E. Unit test nằm trong apps/api/tests. |

## Luồng ghi phòng

1. RoomDialog tạo lệnh create, occupy hoặc collect. features/rooms/api.ts kiểm tra bằng schema chung. Next.js chuyển /api/rooms tới 127.0.0.1:4100/rooms.
2. RoomsController lấy chủ từ AuthService và kiểm tra lại payload. RoomsService áp dụng quy tắc. RoomsRepository ràng buộc workspace khi đọc và ghi qua PrismaService.
3. API trả về Snapshot. UI cập nhật toàn bộ danh sách sau khi ghi thành công. Số tiền là số nguyên đồng. Không tự gửi lại lệnh thu khi kết nối gián đoạn.

## Phiên và dữ liệu

Next.js chuyển tiếp /api đến NestJS. POST /register tạo user và workspace trong một lần ghi, tùy chọn seed 12 phòng. POST /login kiểm tra mật khẩu scrypt với salt riêng. Cookie HttpOnly SameSite=Strict chứa mã phiên ngẫu nhiên. Database giữ bản băm mã phiên và hạn 24 giờ. POST /logout thu hồi phiên hiện tại. Mọi thao tác ghi yêu cầu JSON và đúng Origin local.

GET /rooms lấy workspace từ phiên. POST /rooms nhận create, occupy hoặc collect. Máy chủ tự xác định workspace. Mã phòng chuẩn hóa theo workspace. Cập nhật kiểm tra id, workspace và version trong cùng câu lệnh ghi để chặn thu trùng từ bản cũ. Nếu gặp 409 do dữ liệu đã thay đổi, tải lại trang rồi đối chiếu trước khi thu tiếp.

Bốn bảng đang chạy là users, workspaces, sessions, demo_rooms. Xem packages/database/prisma/schema.prisma và migration 0001_foundation. demo_rooms giữ dữ liệu một kỳ để dùng lại giao diện chặng 03. Khi sang chặng 05–08 cần tách phòng, đợt thuê, hóa đơn và phiếu thu, bảo toàn dữ liệu đang có. Chưa có sổ giao dịch chi tiết.


## Mở rộng

Thêm route và feature theo nghiệp vụ, rồi thêm module NestJS tương ứng. Tạo migration mới thay vì sửa bản đã áp dụng. Chạy lại build cho packages dùng chung và khởi động lại dev sau khi đổi contracts, database hoặc API. Turbo chạy dependency trước mỗi ứng dụng. Cache build chỉ chứa dist và .next. Không đưa .env, .local-pg hoặc dữ liệu khách vào Git.
