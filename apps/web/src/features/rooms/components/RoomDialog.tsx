import { money, status, balance, type Room } from "@/features/rooms/model";
import type { RoomState } from "../useRooms";
import { saveRoom } from "../api";
import { X } from "lucide-react";
export function RoomDialog({ state }: { state: RoomState }) {
  const {
    current,
    modal,
    rooms,
    editing,
    busy,
    wait,
    apply,
    notify,
    warn,
    error,
  } = state;
  if (!current) return null;
  return (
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
              rooms.some((x) => x.code.toLowerCase() === r.code.toLowerCase())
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
            const response = await saveRoom(command);
            apply(response);
            if (!response) notify("Phiên đã hết hạn. Vui lòng đăng nhập lại.");
          } catch (err) {
            warn((err as Error).message);
          } finally {
            wait(false);
          }
        }}
      >
        <section>
          <h2>{editing ? "Phòng " + current.code : "Thêm phòng"}</h2>
          <button type="button" aria-label="Đóng" onClick={() => modal(null)}>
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
  );
}
