import { money, status, balance, type Room } from "@/features/rooms/model";
import { ChevronRight } from "lucide-react";
import type { RoomState } from "../useRooms";
export function RoomGrid({
  state,
  searchBox,
}: {
  state: RoomState;
  searchBox: React.ReactNode;
}) {
  const { filter, pick, shown, modal } = state;
  return (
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
  );
}
