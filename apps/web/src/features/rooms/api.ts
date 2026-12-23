import { request } from "@/lib/http";
import { change, type Snapshot } from "@haopak/contracts";
export const loadRooms = (): Promise<Snapshot | null> => request("rooms");
export const saveRoom = (data: unknown): Promise<Snapshot | null> => {
  const result = change.safeParse(data);
  if (!result.success) throw Error("Kiểm tra lại dữ liệu đã nhập.");
  return request("rooms", result.data);
};
