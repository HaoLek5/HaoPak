# HaoPak · 0.4.0

Quản lý nhà cho thuê cho chủ trọ. Chặng 04 chạy trên máy cá nhân, một nhà mỗi tài khoản, kỳ thử tháng 12/2026. Dùng dữ liệu giả và mật khẩu riêng cho bản thử. Chưa hỗ trợ triển khai công khai, quên mật khẩu hoặc thanh toán thật.

## Khởi động trên Windows

Cần Node.js 22.23.4, npm và PostgreSQL 16 có bộ công cụ dòng lệnh. Mở PowerShell tại thư mục chứa package.json. Mặc định dùng C:/Program Files/PostgreSQL/16/bin. Nếu cài nơi khác, đặt biến môi trường PG_BIN trỏ tới thư mục bin. Dùng terminal riêng của dự án, không đặt DATABASE_URL trỏ tới cơ sở dữ liệu khác.

```powershell
npm.cmd ci
npm.cmd run setup
npm.cmd run dev
```

Setup tạo cụm PostgreSQL riêng ở .local-pg, sinh mật khẩu ngẫu nhiên trong .env, khởi động database trên 127.0.0.1:55432, tạo Prisma Client và áp dụng migration. Thư mục này và .env được loại khỏi Git. Giữ cả hai khi sao lưu. Lần sau chỉ cần chạy node scripts/postgres.mjs rồi npm.cmd run dev. Khi chạy lại setup, dừng API trước để Prisma cập nhật thư viện trên Windows.

Mở [HaoPak](http://127.0.0.1:3100/#phong). Web chuyển /api sang NestJS ở 127.0.0.1:4100. Giữ nguyên địa chỉ IP và cổng để khớp kiểm tra Origin. Dừng web và API bằng Ctrl+C ở terminal chạy dev. Dừng riêng database bằng node scripts/postgres.mjs stop. Khi sửa API hãy khởi động lại dev.

## Nghiệm thu

1. Chọn **Lần đầu sử dụng? Tạo tài khoản**. Dùng email thử, mật khẩu 8–128 ký tự và giữ tùy chọn 12 phòng mẫu. Không có email gửi ra ngoài.
2. Kiểm tra Tổng quan có 9/12 phòng đã thuê. Thử thêm mã 101 trùng, sau đó tạo 104A giá 3.000.000 đ. Nhận khách và thu 1.000.000 đ.
3. Đăng xuất và đăng nhập lại. Kiểm tra Công nợ còn 2.000.000 đ cho 104A. Thu đủ rồi kiểm tra phòng còn khách và không còn nợ.
4. Tạo tài khoản thứ hai, bỏ chọn phòng mẫu. Danh sách phải trống và có thể tạo 104A độc lập.

Dữ liệu LocalStorage 0.3 vẫn ở trình duyệt cũ, không tự chuyển vào PostgreSQL. Đóng cửa sổ riêng tư không xóa dữ liệu trên máy chủ.

## Mã nguồn và kiểm thử

- app/ chứa Next.js, trang chính và form tài khoản. api/main.ts xử lý xác thực và phòng. api/seed.ts tạo dữ liệu khi đăng ký. prisma/ chứa schema thực tế và migration. [DESIGN.md](DESIGN.md) trình bày nghiệp vụ và [schema.dbml](schema.dbml) là mô hình đích.
- npm test kiểm tra kiểu web và API. npm run build biên dịch Next.js. Khi dev đang chạy, dùng terminal thứ hai chạy npm run e2e với Edge hoặc đặt HAOPAK_BROWSER=chrome. Các test tạo tài khoản ngẫu nhiên @example.test lưu lại trong database local, không dùng dữ liệu thật.
- AGENTS.md chứa hướng dẫn công cụ do Next.js tạo.
## Quy trình nghiệm thu

Mỗi chặng cập nhật tài liệu và kiểm thử cùng mã nguồn. Chủ sản phẩm xem bản local, nêu chỉnh sửa hoặc xác nhận chặng đạt. Chỉ sau xác nhận mới đẩy chặng tương ứng lên [HaoLek5/HaoPak](https://github.com/HaoLek5/HaoPak). Trước khi đẩy, kiểm tra lịch sử remote và nội dung thay đổi, giữ nguyên công việc có sẵn. Không đưa bí mật, dữ liệu khách, file build hay thư mục phụ thuộc vào Git.

