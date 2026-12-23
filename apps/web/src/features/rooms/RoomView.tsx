"use client";
import {
  CalendarDays,
  Building2,
  Plus,
  Search,
  DoorOpen,
  Wallet,
  Users,
  ChevronRight,
  CheckCircle2,
} from "lucide-react";
import { money, balance, type Room } from "@/features/rooms/model";
import { request } from "@/lib/http";
import { Sidebar, pages } from "@/components/layout/Sidebar";
import { RoomGrid } from "./components/RoomGrid";
import { RoomDialog } from "./components/RoomDialog";
import { useRooms } from "./useRooms";
import Link from "next/link";
export function RoomView({ page }: { page: string }) {
  const state = useRooms();
  const {
    rooms,
    query,
    search,
    profile,
    loading,
    busy,
    notice,
    notify,
    apply,
    shown,
    occupied,
    sum,
    modal,
  } = state;
  const debtors = rooms.filter(balance).sort((a, b) => balance(b) - balance(a));
  const list = shown.filter((r) =>
    page === "khach" ? r.name : balance(r) > 0,
  );
  const total = rooms.reduce((s, r) => s + r.paid + balance(r), 0);
  const collected = rooms.reduce((s, r) => s + r.paid, 0);
  const stats = [
    { label: "Đang thuê", value: occupied + " / " + rooms.length, Icon: Users },
    { label: "Phòng trống", value: rooms.length - occupied, Icon: DoorOpen },
    { label: "Đã thu", value: sum((r) => r.paid), Icon: CheckCircle2 },
    { label: "Còn phải thu", value: sum(balance), Icon: Wallet },
  ];
  const searchBox = (
    <label className="search">
      <Search size={17} />
      <input
        type="search"
        aria-label="Tìm phòng hoặc khách"
        placeholder="Tìm phòng hoặc khách"
        value={query}
        onChange={(e) => search(e.target.value)}
      />
    </label>
  );
  function rows(data: Room[]) {
    return (
      <div className="rows">
        {data.map((r) => (
          <button key={r.code} onClick={() => modal(r)}>
            <b>
              {r.name}
              <small>
                P. {r.code} · Tầng {r.floor}
              </small>
            </b>
            <span>
              Đã thu<small>{money(r.paid)}</small>
            </span>
            <span>
              {balance(r) ? "Còn nợ" : "Đã đủ"}
              <small>{money(balance(r))}</small>
            </span>
            <ChevronRight size={17} />
          </button>
        ))}
        {!data.length && (
          <p>
            {query
              ? "Không có kết quả phù hợp."
              : page === "khach"
                ? "Chưa có khách thuê."
                : "Không còn phòng nợ tiền thuê."}
          </p>
        )}
      </div>
    );
  }
  if (loading) return <div className="auth">Đang tải HaoPak…</div>;
  if (!profile)
    return <div className="auth">{notice || "Đang tải HaoPak…"}</div>;
  return (
    <>
      <Sidebar page={page} />{" "}
      <main>
        <section className="owner">
          <small>{profile.email}</small>
          <button
            disabled={busy}
            onClick={async () => {
              try {
                await request("logout", {});
                apply(null);
              } catch {
                notify("Chưa đăng xuất được, vui lòng thử lại.");
              }
            }}
          >
            Đăng xuất
          </button>
        </section>
        {notice && <p role="alert">{notice}</p>}
        <section className="top">
          <b>
            <Building2 size={18} />
            {profile.house}
          </b>
          <small>
            <CalendarDays size={16} />
            Tháng 12/2026
          </small>
        </section>
        <section>
          <h1>{pages.find((p) => p.id === page)?.title}</h1>
          {page === "phong" && (
            <button
              className="primary"
              onClick={() =>
                modal({ floor: 1, code: "", name: "", rent: 3000000, paid: 0 })
              }
            >
              <Plus size={18} />
              Thêm phòng
            </button>
          )}
        </section>
        {["phong", "tong-quan"].includes(page) && (
          <article>
            {stats.map(({ label, value, Icon }) => (
              <div key={label}>
                <small>
                  <Icon size={17} />
                  {label}
                </small>
                <strong>{value}</strong>
              </div>
            ))}
          </article>
        )}
        {page === "tong-quan" && (
          <>
            <div className="panels">
              {[
                {
                  label: "Tỷ lệ lấp đầy",
                  v: occupied,
                  max: rooms.length,
                  text:
                    occupied + " trên " + rooms.length + " phòng đã cho thuê",
                },
                {
                  label: "Tiến độ thu tiền",
                  v: collected,
                  max: total,
                  text: "Tổng tiền thuê " + money(total),
                },
              ].map(({ label, v, max, text }) => (
                <div key={label}>
                  <section>
                    <b>{label}</b>
                    <strong>{max ? Math.round((100 * v) / max) : 0}%</strong>
                  </section>
                  <progress value={v} max={max || 1} />
                  <small>{text}</small>
                </div>
              ))}
            </div>
            <section>
              <h3>Phòng cần thu tiền</h3>
              <Link href="/debts">Xem tất cả ({debtors.length})</Link>
            </section>
            {rows(debtors.slice(0, 5))}
          </>
        )}
        {["khach", "cong-no"].includes(page) && (
          <>
            <section className="tools">
              <h3>
                {page === "khach"
                  ? list.length + " khách đang thuê"
                  : list.length +
                    " phòng · " +
                    money(list.reduce((s, r) => s + balance(r), 0))}
              </h3>
              {searchBox}
            </section>
            {rows(list)}
          </>
        )}
        {page === "phong" && <RoomGrid state={state} searchBox={searchBox} />}
      </main>
      <RoomDialog state={state} />
    </>
  );
}
