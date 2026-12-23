import {
  Injectable,
  BadRequestException,
  ConflictException,
} from "@nestjs/common";
import { Change, Snapshot } from "@haopak/contracts";
import { RoomsRepository } from "./rooms.repository";
import { unique } from "../../common/validation";
type Owner = { email: string; space: { id: string; name: string } };
@Injectable()
export class RoomsService {
  constructor(private readonly repo: RoomsRepository) {}
  async list({ space, email }: Owner): Promise<Snapshot> {
    return { email, house: space.name, rooms: await this.repo.list(space.id) };
  }
  async save(owner: Owner, cmd: Change) {
    const workspaceId = owner.space.id;
    if (cmd.type === "create") {
      await this.repo
        .create(workspaceId, cmd)
        .catch((e) => unique(e, "Mã phòng đã tồn tại."));
    } else {
      const where = { id: cmd.id, workspaceId, version: cmd.version };
      const room = await this.repo.find(where);
      if (!room)
        throw new ConflictException(
          "Dữ liệu đã thay đổi. Vui lòng tải lại trang.",
        );
      if (
        cmd.type === "occupy"
          ? !!room.name
          : !room.name || room.paid + cmd.amount > room.rent
      )
        throw new BadRequestException(
          "Trạng thái phòng hoặc số tiền không hợp lệ.",
        );
      const updated = await this.repo.update(where, cmd);
      if (!updated.count)
        throw new ConflictException("Vui lòng tải lại phòng trước khi lưu.");
    }
    return this.list(owner);
  }
}
