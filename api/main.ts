import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import {
  Module,
  Controller,
  Get,
  Post,
  Body,
  Headers,
  Res,
  UnauthorizedException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from "@nestjs/common";
import { PrismaClient, Prisma } from "@prisma/client";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { ServerResponse } from "node:http";
import { z } from "zod";
import { initial } from "./seed";
const db = new PrismaClient();
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
const derive = promisify(scrypt);
const credentials = z.object({
  email: z.string().trim().email().max(254).toLowerCase(),
  password: z.string().min(8).max(128),
  sample: z.boolean().optional(),
});
const change = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("create"),
    code: z.string().trim().min(1).max(10),
    floor: z.number().int().min(1).max(100),
    rent: z.number().int().positive().max(999999999),
  }),
  z.object({
    type: z.literal("occupy"),
    id: z.string().uuid(),
    version: z.number().int(),
    name: z.string().trim().min(1).max(60),
  }),
  z.object({
    type: z.literal("collect"),
    id: z.string().uuid(),
    version: z.number().int(),
    amount: z.number().int().positive().max(999999999),
  }),
]);
function parse<T>(schema: z.ZodType<T>, data: unknown) {
  const result = schema.safeParse(data);
  if (!result.success)
    throw new BadRequestException("Kiểm tra lại dữ liệu đã nhập.");
  return result.data;
}
function token(cookie = "") {
  return hash(
    cookie.match(/(?:^|; *)hp_session=([a-f0-9]{64})(?:;|$)/)?.[1] || "",
  );
}
async function owner(cookie: string) {
  const session = await db.session.findUnique({
    where: { tokenHash: token(cookie) },
    include: {
      user: {
        select: {
          email: true,
          workspaces: { select: { id: true, name: true }, take: 1 },
        },
      },
    },
  });
  if (
    !session ||
    session.expiresAt <= new Date() ||
    !session.user.workspaces.length
  )
    throw new UnauthorizedException("Vui lòng đăng nhập lại.");
  return { email: session.user.email, space: session.user.workspaces[0] };
}
function unique(error: unknown, message: string): never {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  )
    throw new ConflictException(message);
  throw error;
}
@Controller()
class AuthController {
  @Post("login")
  async login(
    @Body() data: unknown,
    @Res({ passthrough: true }) res: ServerResponse,
  ) {
    const { email, password } = parse(credentials, data);
    const user = await db.user.findUnique({ where: { email } });
    const [salt, key] = (user?.passwordHash ?? "dummy:").split(":");
    const actual = (await derive(password, salt, 64)) as Buffer;
    if (!user || !timingSafeEqual(actual, Buffer.from(key, "hex")))
      throw new UnauthorizedException("Email hoặc mật khẩu chưa đúng.");
    return this.issue(user.id, res);
  }
  @Post("register")
  async register(
    @Body() data: unknown,
    @Res({ passthrough: true }) res: ServerResponse,
  ) {
    const { email, password, sample } = parse(credentials, data);
    const salt = randomBytes(16).toString("hex");
    const key = (await derive(password, salt, 64)) as Buffer;
    const user = await db.user
      .create({
        data: {
          email,
          passwordHash: salt + ":" + key.toString("hex"),
          workspaces: {
            create: {
              name: sample ? "Nhà An Bình" : "Nhà của tôi",
              rooms: { create: sample ? initial : [] },
            },
          },
        },
      })
      .catch((e) => unique(e, "Email đã đăng ký."));
    return this.issue(user.id, res);
  }
  async issue(userId: string, res: ServerResponse) {
    const raw = randomBytes(32).toString("hex");
    await db.session.create({
      data: {
        userId,
        tokenHash: hash(raw),
        expiresAt: new Date(Date.now() + 86400000),
      },
    });
    res.setHeader(
      "Set-Cookie",
      "hp_session=" +
        raw +
        "; Path=/api; HttpOnly; SameSite=Strict; Max-Age=86400",
    );
    return { ok: true };
  }
  @Post("logout")
  async logout(
    @Headers("cookie") cookie: string,
    @Res({ passthrough: true }) res: ServerResponse,
  ) {
    await db.session.deleteMany({ where: { tokenHash: token(cookie) } });
    res.setHeader(
      "Set-Cookie",
      "hp_session=; Path=/api; HttpOnly; SameSite=Strict; Max-Age=0",
    );
    return { ok: true };
  }
}
@Controller("rooms")
class RoomController {
  @Get()
  async list(@Headers("cookie") cookie: string) {
    const { email, space } = await owner(cookie);
    const rooms = await db.room.findMany({
      where: { workspaceId: space.id },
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
    return { email, house: space.name, rooms };
  }
  @Post()
  async save(@Headers("cookie") cookie: string, @Body() data: unknown) {
    const { space } = await owner(cookie);
    const cmd = parse(change, data);
    const workspaceId = space.id;
    if (cmd.type === "create") {
      await db.room
        .create({
          data: {
            workspaceId,
            code: cmd.code,
            codeKey: cmd.code.normalize().toLowerCase(),
            floor: cmd.floor,
            rent: cmd.rent,
          },
        })
        .catch((e) => unique(e, "Mã phòng đã tồn tại."));
    } else {
      const where = { id: cmd.id, workspaceId, version: cmd.version };
      const room = await db.room.findFirst({ where });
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
      const updated = await db.room.updateMany({
        where,
        data: {
          version: { increment: 1 },
          ...(cmd.type === "occupy"
            ? { name: cmd.name }
            : { paid: { increment: cmd.amount } }),
        },
      });
      if (!updated.count)
        throw new ConflictException("Vui lòng tải lại phòng trước khi lưu.");
    }
    return this.list(cookie);
  }
}
@Module({ controllers: [AuthController, RoomController] })
class AppModule {}
async function bootstrap() {
  await db.$connect();
  const app = await NestFactory.create(AppModule);
  app.use(
    (
      req: { method: string; headers: Record<string, string> },
      res: ServerResponse,
      next: () => void,
    ) => {
      res.setHeader("Cache-Control", "no-store");
      if (
        req.method !== "GET" &&
        (req.headers.origin !== "http://127.0.0.1:3100" ||
          !req.headers["content-type"]?.startsWith("application/json"))
      ) {
        res.writeHead(403);
        res.end();
        return;
      }
      next();
    },
  );
  await app.listen(4100, "127.0.0.1");
}
bootstrap();
