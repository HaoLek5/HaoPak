import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { loadRooms } from "./api";
import { money, status, balance, type Room } from "@/features/rooms/model";
export function useRooms() {
  const router = useRouter();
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
    if (!result) router.replace("/login");
    identify(result);
    set(result?.rooms ?? []);
    modal(null);
    pick("Tất cả");
    search("");
    notify("");
  }
  async function refresh() {
    try {
      apply(await loadRooms());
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
  return {
    rooms,
    filter,
    pick,
    query,
    search,
    current,
    error,
    warn,
    profile,
    loading,
    busy,
    wait,
    notice,
    notify,
    apply,
    refresh,
    shown,
    occupied,
    sum,
    editing,
    modal,
  };
}
export type RoomState = ReturnType<typeof useRooms>;
