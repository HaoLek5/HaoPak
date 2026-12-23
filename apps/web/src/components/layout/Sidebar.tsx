import Link from "next/link";
import { LayoutDashboard, House, Building2, Users, Wallet } from "lucide-react";
export const pages = [
  { id: "tong-quan", title: "Tổng quan", icon: LayoutDashboard },
  { id: "phong", title: "Phòng thuê", icon: Building2 },
  { id: "khach", title: "Khách thuê", icon: Users },
  { id: "cong-no", title: "Công nợ", icon: Wallet },
];
export function Sidebar({ page }: { page: string }) {
  return (
    <header>
      <nav>
        <b>
          <House /> HaoPak
        </b>
        <div>
          {pages.map(({ id, title, icon: Icon }) => (
            <Link
              key={id}
              href={routes[id]}
              aria-current={page === id ? "page" : undefined}
            >
              <Icon size={19} />
              {title}
            </Link>
          ))}
        </div>
        <span>HaoPak · Local 0.4.1</span>
      </nav>
    </header>
  );
}
export const routes: Record<string, string> = {
  phong: "/rooms",
  "tong-quan": "/dashboard",
  khach: "/tenants",
  "cong-no": "/debts",
};
