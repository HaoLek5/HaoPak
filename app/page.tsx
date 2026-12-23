"use client";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  CalendarDays,
  House,
  Building2,
  Plus,
  Search,
  X,
  DoorOpen,
  Wallet,
  Users,
  ChevronRight,
  CheckCircle2,
} from "lucide-react";
import { Account, request } from "./account";
type Room = {
  id?: string;
  version?: number;
  code: string;
  floor: number;
  name: string;
  rent: number;
  paid: number;
};
const money = (v: number) => v.toLocaleString("vi-VN") + " đ";
const balance = (r: Room) => (r.name ? r.rent - r.paid : 0);
const status = (r: Room) =>
  !r.name ? "Trống" : balance(r) ? "Còn nợ" : "Đã thu";
const pages = [
  { id: "tong-quan", title: "Tổng quan", icon: LayoutDashboard },
  { id: "phong", title: "Phòng thuê", icon: Building2 },
  { id: "khach", title: "Khách thuê", icon: Users },
  { id: "cong-no", title: "Công nợ", icon: Wallet },
];
export default function Page() {
  const [rooms, set] = useState<Room[]>([]),
    [filter, pick] = useState("Tất cả"),
    [query, search] = useState(""),
    [current, open] = useState<Room | null>(null),
    [error, warn] = useState("");

  const [profile, identify] = useState<{ email: string; house: string } | null>(
    null,
  );
  const [loading, load] = useState(true),
    [busy, wait] = useState(false),
    [notice, notify] = useState("");
  function apply(
    result: { email: string; house: string; rooms: Room[] } | null,
  ) {
    identify(result);
    set(result?.rooms ?? []);
    modal(null);
    pick("Tất cả");
    search("");
    notify("");
  }
  async function refresh() {
    try {
      apply(await request("rooms"));
    } catch {
      notify("Không kết nối được API. Hãy kiểm tra máy chủ local.");
    } finally {
      load(false);
    }
  }
  useEffect(() => {
    void refresh();
  }, []);
  const shown = rooms.filter(
    (r) =>
      (filter === "Tất cả" || status(r) === filter) &&
      (r.code + " " + r.name)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const occupied = rooms.filter((r) => r.name).length;
  const sum = (fn: (r: Room) => number) =>
    money(rooms.reduce((s, r) => s + fn(r), 0));
  const editing = !!current?.code;
  function modal(r: Room | null) {
    warn("");
    open(r);
  }
  const [page, navigate] = useState("phong");
  useEffect(() => {
    function sync() {
      navigate(
        pages.find((p) => p.id === location.hash.slice(1))?.id ?? "phong",
      );
      search("");
      pick("Tất cả");
      open(null);
    }
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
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
  if (!profile) return <Account onLogin={refresh} message={notice} />;
  return (
    <>
      <header>
        <nav>
          <b>
            <House /> HaoPak
          </b>
          <div>
            {pages.map(({ id, title, icon: Icon }) => (
              <a
                key={id}
                href={"#" + id}
                aria-current={page === id ? "page" : undefined}
              >
                <Icon size={19} />
                {title}
              </a>
            ))}
          </div>
          <span>HaoPak · Local 0.4</span>
        </nav>
      </header>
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
              <a href="#cong-no">Xem tất cả ({debtors.length})</a>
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
        {page === "phong" && (
          <>
            <section className="tools">
              <div className="tabs">
                {["Tất cả", "Còn nợ", "Đã thu", "Trống"].map((f) => (
                  <button
                    key={f}
                    className={filter === f ? "selected" : ""}
                    onClick={() => pick(f)}
                  >
                    {f}
                  </button>
                ))}
              </div>
              {searchBox}
            </section>
            {Array.from(new Set(shown.map((r) => r.floor)))
              .sort((a, b) => a - b)
              .map((f) => (
                <div key={f}>
                  <h3>Tầng {f}</h3>
                  <div className="grid">
                    {shown
                      .filter((r) => r.floor === f)
                      .sort((a, b) =>
                        a.code.localeCompare(b.code, "vi", { numeric: true }),
                      )
                      .map((r) => (
                        <button
                          className="room"
                          key={r.code}
                          onClick={() => modal(r)}
                        >
                          <section>
                            <b>P. {r.code}</b>
                            <em
                              className={
                                !r.name ? "empty" : balance(r) ? "debt" : "paid"
                              }
                            >
                              {status(r)}
                            </em>
                          </section>
                          <p>{r.name || "Chưa có khách"}</p>
                          <section>
                            <span>
                              {balance(r)
                                ? "Nợ " + money(balance(r))
                                : money(r.rent) + "/tháng"}
                            </span>
                            <ChevronRight size={16} />
                          </section>
                        </button>
                      ))}
                  </div>
                </div>
              ))}
            {!shown.length && <p>Không tìm thấy phòng phù hợp.</p>}
          </>
        )}
      </main>
      {current && (
        <dialog
          ref={(el) => {
            if (el && !el.open) el.showModal();
          }}
          onCancel={() => modal(null)}
          aria-label="Thông tin phòng"
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              const r = { ...current };
              if (!editing) {
                r.code = String(data.get("code")).trim();
                r.floor = Number(data.get("floor"));
                r.rent = Number(data.get("rent"));
                if (
                  !r.code ||
                  rooms.some(
                    (x) => x.code.toLowerCase() === r.code.toLowerCase(),
                  )
                )
                  return warn("Hãy nhập mã phòng chưa sử dụng.");
              } else if (!r.name) {
                r.name = String(data.get("name")).trim();
                if (!r.name) return warn("Cần nhập tên khách.");
              } else r.paid += Number(data.get("amount"));
              if (busy) return;
              wait(true);
              try {
                const command = !editing
                  ? {
                      type: "create",
                      code: r.code,
                      rent: r.rent,
                      floor: r.floor,
                    }
                  : !current.name
                    ? {
                        type: "occupy",
                        id: r.id,
                        version: r.version,
                        name: r.name,
                      }
                    : {
                        type: "collect",
                        id: r.id,
                        version: r.version,
                        amount: r.paid - current.paid,
                      };
                const response = await request("rooms", command);
                apply(response);
                if (!response)
                  notify("Phiên đã hết hạn. Vui lòng đăng nhập lại.");
              } catch (err) {
                warn((err as Error).message);
              } finally {
                wait(false);
              }
            }}
          >
            <section>
              <h2>{editing ? "Phòng " + current.code : "Thêm phòng"}</h2>
              <button
                type="button"
                aria-label="Đóng"
                onClick={() => modal(null)}
              >
                <X />
              </button>
            </section>
            {!editing ? (
              <>
                <label>
                  Mã phòng
                  <input autoFocus required name="code" maxLength={10} />
                </label>
                <label>
                  Tầng
                  <input
                    type="number"
                    min="1"
                    max="100"
                    defaultValue="1"
                    required
                    name="floor"
                  />
                </label>
                <label>
                  Giá thuê tháng (đ)
                  <input
                    type="number"
                    min="1"
                    max="999999999"
                    required
                    name="rent"
                    defaultValue={current.rent}
                  />
                </label>
              </>
            ) : (
              <>
                <p>
                  Tầng {current.floor} · {money(current.rent)}/tháng
                </p>
                {!current.name ? (
                  <label>
                    Tên khách nhận phòng
                    <input autoFocus required name="name" maxLength={60} />
                  </label>
                ) : (
                  <>
                    <h3>{current.name}</h3>
                    <p>
                      Đã thu {money(current.paid)} · Còn nợ{" "}
                      {money(balance(current))}
                    </p>
                    {balance(current) > 0 && (
                      <label>
                        Số tiền thu thêm (đ)
                        <input
                          autoFocus
                          type="number"
                          name="amount"
                          min="1"
                          max={balance(current)}
                          defaultValue={balance(current)}
                          required
                        />
                      </label>
                    )}
                  </>
                )}
              </>
            )}
            {error && <p role="alert">{error}</p>}
            {(!current.name || balance(current) > 0) && (
              <button className="primary">
                {!editing
                  ? "Lưu phòng"
                  : !current.name
                    ? "Nhận phòng"
                    : "Ghi nhận thanh toán"}
              </button>
            )}
          </form>
        </dialog>
      )}
    </>
  );
}
