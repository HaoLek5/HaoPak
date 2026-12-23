# HaoPak

Ứng dụng quản lý nhà cho thuê dành cho chủ trọ. Chặng 03 là bản thử giao diện một nhà, một kỳ tháng 12/2026, có dữ liệu mẫu. Chưa triển khai máy chủ nghiệp vụ, đăng nhập hay thanh toán thật. Chỉ dùng dữ liệu giả.

## Chạy local

Dùng Node.js 22.23.4 và npm 10 hoặc môi trường tương thích. Từ thư mục chứa package.json chạy lần lượt

```sh
npm ci
npm run dev
```

Mở [HaoPak](http://127.0.0.1:3100/#phong). Dùng Ctrl+C để dừng. Trên Windows có thể dùng npm.cmd nếu PowerShell chặn npm.ps1. Không cần biến môi trường hoặc database cho chặng 03.

## Thử trong 2 phút

1. Dùng cửa sổ riêng tư mới để có 12 phòng mẫu, 9 đang thuê và 3 trống. Kiểm tra Tổng quan hiển thị lấp đầy 75%.
2. Trong Phòng thuê chọn Thêm phòng. Thử mã 101 đã tồn tại, sau đó lưu 104A tầng 1 với giá 3.000.000 đ.
3. Mở 104A, nhập tên khách giả và nhận phòng. Tìm khách trong Khách thuê rồi thu 1.000.000 đ.
4. Mở Công nợ, tải lại trang. Phòng còn nợ 2.000.000 đ. Thu nốt và xác nhận phòng biến mất khỏi danh sách nợ nhưng vẫn có khách.
5. Thu nhỏ cửa sổ để kiểm tra thanh điều hướng dưới. Kiểm tra nút Quay lại của trình duyệt.

Dữ liệu chỉ lưu trong localStorage trên cùng trình duyệt và địa chỉ. Bản thử đọc khóa haopak-demo-v1 và dùng nha-minh-demo-v1 nếu chưa có khóa mới. Đóng tất cả cửa sổ riêng tư để bỏ dữ liệu thử trong phiên đó. Không dùng nhiều tab để ghi đồng thời.

## Đọc mã và kiểm tra

- [Nghiệp vụ và thiết kế dữ liệu](DESIGN.md) giải thích phạm vi, công thức, kiến trúc và lộ trình. [schema.dbml](schema.dbml) mô tả mô hình đích, có thể xem bằng công cụ hỗ trợ DBML.
- app/layout.tsx khai báo ngôn ngữ và tiêu đề. app/page.tsx quản lý trạng thái, điều hướng bằng URL hash và form. app/style.css chứa bố cục responsive. tests/rooms.spec.ts kiểm thử luồng chính. AGENTS.md là chỉ dẫn Next.js sinh cho công cụ hỗ trợ lập trình.
- `npm test` kiểm tra TypeScript. `npm run build` biên dịch bản production cục bộ. Chạy `npm run e2e` ở terminal thứ hai khi dev server đang mở. Playwright mặc định dùng Edge đã cài, với kích thước 1366×900 và 375×812. Có thể đặt HAOPAK_BROWSER=chrome nếu đã cài Chrome.

## Quy trình nghiệm thu

Mỗi chặng cập nhật tài liệu và kiểm thử cùng mã nguồn. Chủ sản phẩm xem bản local, nêu chỉnh sửa hoặc xác nhận chặng đạt. Chỉ sau xác nhận mới đẩy chặng tương ứng lên [HaoLek5/HaoPak](https://github.com/HaoLek5/HaoPak). Trước khi đẩy, kiểm tra lịch sử remote và nội dung thay đổi, giữ nguyên công việc có sẵn. Không đưa bí mật, dữ liệu khách, file build hay thư mục phụ thuộc vào Git.
