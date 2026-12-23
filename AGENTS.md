# HaoPak · Hướng dẫn phát triển

- Đọc README.md và docs trước khi sửa. Xem hướng dẫn Next.js đi kèm bản đã cài tại node_modules/next/dist/docs trước khi thay đổi web.
- Dùng pnpm từ gốc. Giữ app route gọn, tách giao diện và thao tác dữ liệu theo feature. Đặt schema trao đổi trong packages/contracts, tránh nhập package database vào web.
- Controller kiểm tra đầu vào và phiên. Service xử lý nghiệp vụ. Truy vấn phòng luôn giới hạn workspace từ phiên. Kiểm tra version khi ghi. Mọi số tiền tính bằng đồng nguyên.
- Bổ sung test cho thay đổi, chạy pnpm test, pnpm build và pnpm e2e. Cập nhật tài liệu hiện có khi thay đổi cách chạy, kiến trúc hoặc quy tắc. Tránh tạo tài liệu trùng.
- Không sửa migration đã áp dụng. Không đưa bí mật hoặc dữ liệu thật vào mã nguồn. Chỉ push chặng đã được chủ dự án xác nhận.
