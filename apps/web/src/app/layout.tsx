import "./style.css";
export const metadata = { title: "HaoPak · Quản lý phòng" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
