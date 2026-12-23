import type { Room as StoredRoom } from "@haopak/contracts";
export type Room = Omit<StoredRoom, "id" | "version"> &
  Partial<Pick<StoredRoom, "id" | "version">>;
export const money = (v: number) => v.toLocaleString("vi-VN") + " đ";
export const balance = (r: Room) => (r.name ? r.rent - r.paid : 0);
export const status = (r: Room) =>
  !r.name ? "Trống" : balance(r) ? "Còn nợ" : "Đã thu";
