import { PrismaService } from "../../infrastructure/database/prisma.service";
import { Injectable } from "@nestjs/common";
import { Change } from "@haopak/contracts";
type Scope = { workspaceId: string; id: string; version: number };
@Injectable()
export class RoomsRepository {
  constructor(private readonly db: PrismaService) {}
  list(workspaceId: string) {
    return this.db.room.findMany({
      where: { workspaceId },
      orderBy: { code: "asc" },
      select: {
        id: true,
        version: true,
        code: true,
        floor: true,
        rent: true,
        name: true,
        paid: true,
      },
    });
  }
  create(workspaceId: string, cmd: Extract<Change, { type: "create" }>) {
    return this.db.room.create({
      data: {
        workspaceId,
        code: cmd.code,
        codeKey: cmd.code.normalize().toLowerCase(),
        floor: cmd.floor,
        rent: cmd.rent,
      },
    });
  }
  find(where: Scope) {
    return this.db.room.findFirst({ where });
  }
  update(where: Scope, cmd: Exclude<Change, { type: "create" }>) {
    return this.db.room.updateMany({
      where,
      data: {
        version: { increment: 1 },
        ...(cmd.type === "occupy"
          ? { name: cmd.name }
          : { paid: { increment: cmd.amount } }),
      },
    });
  }
}
