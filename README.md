# HaoPak · 0.4.1

Ứng dụng quản lý nhà cho thuê trên máy cá nhân. Một nhà cho mỗi tài khoản, kỳ mẫu tháng 12/2026. Dùng dữ liệu giả. Chưa có thanh toán thật, khôi phục mật khẩu hoặc triển khai công khai.

- [Kiến trúc và luồng dữ liệu](docs/ARCHITECTURE.md)
- [Quy tắc nghiệp vụ và lộ trình](docs/BUSINESS.md)
- [Schema đang chạy](packages/database/prisma/schema.prisma) · [Mô hình đích](docs/schema.dbml)

## Chạy trên Windows

Dùng Node.js 22.23.4, pnpm 12.29.0 và PostgreSQL 16. Chạy lệnh từ thư mục chứa pnpm-workspace.yaml. Nếu cần đặt PG_BIN trỏ tới thư mục bin của PostgreSQL, mặc định C:/Program Files/PostgreSQL/16/bin. Không đặt DATABASE_URL ngoài trỏ đến hệ thống khác.

Lần đầu hoặc khi nâng từ chặng 04, dừng web và API cũ, giữ nguyên .env và .local-pg. Chạy lần lượt trong PowerShell.

~~~powershell
pnpm.cmd install --frozen-lockfile
pnpm.cmd run setup
pnpm.cmd dev
~~~

Setup khởi động hoặc tạo cụm PostgreSQL riêng trên 127.0.0.1:55432, tạo Prisma Client và áp dụng migration còn thiếu. scripts/postgres.mjs sinh .env khi khởi tạo mới. File .env.example chỉ minh họa, không cần chép. Giữ .env và .local-pg cùng nhau khi sao lưu. Sau khi khởi động lại máy, chạy node scripts/postgres.mjs rồi pnpm.cmd dev.

Mở [HaoPak](http://127.0.0.1:3100/rooms). Không đổi hostname hoặc port vì API kiểm tra Origin. Dừng web và API bằng Ctrl+C, dừng database riêng bằng node scripts/postgres.mjs stop.

## Kiểm thử

- pnpm.cmd test kiểm tra TypeScript và quy tắc phòng, không cần dữ liệu thật.
- pnpm.cmd build biên dịch các gói và ứng dụng. Chạy sau setup, trước khi khởi động dev.
- pnpm.cmd e2e chạy trong terminal thứ hai khi dev đang mở. Dùng Edge hoặc đặt HAOPAK_BROWSER=chrome. Bộ test tạo các tài khoản @example.test độc lập trong DB local và giữ lại sau test.

## Nghiệm thu

1. Chọn **Lần đầu sử dụng? Tạo tài khoản**. Dùng email thử, mật khẩu 8–128 ký tự và giữ tùy chọn 12 phòng mẫu. Không có email gửi ra ngoài.
2. Kiểm tra Tổng quan có 9/12 phòng đã thuê. Thử thêm mã 101 trùng, sau đó tạo 104A giá 3.000.000 đ. Nhận khách và thu 1.000.000 đ.
3. Đăng xuất và đăng nhập lại. Kiểm tra Công nợ còn 2.000.000 đ cho 104A. Thu đủ rồi kiểm tra phòng còn khách và không còn nợ.
4. Tạo tài khoản thứ hai, bỏ chọn phòng mẫu. Danh sách phải trống và có thể tạo 104A độc lập.

Dữ liệu LocalStorage 0.3 vẫn ở trình duyệt cũ, không tự chuyển vào PostgreSQL. Đóng cửa sổ riêng tư không xóa dữ liệu trên máy chủ.

## Quy trình nghiệm thu

Mỗi chặng cập nhật tài liệu và kiểm thử cùng mã nguồn. Chủ sản phẩm xem bản local, nêu chỉnh sửa hoặc xác nhận chặng đạt. Chỉ sau xác nhận mới đẩy chặng tương ứng lên [HaoLek5/HaoPak](https://github.com/HaoLek5/HaoPak). Trước khi đẩy, kiểm tra lịch sử remote và nội dung thay đổi, giữ nguyên công việc có sẵn. Không đưa bí mật, dữ liệu khách, file build hay thư mục phụ thuộc vào Git.

