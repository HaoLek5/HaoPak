import { PrismaService } from "../../infrastructure/database/prisma.service";
import { Injectable, UnauthorizedException } from "@nestjs/common";
import { initial } from "@haopak/database";
import { credentials } from "@haopak/contracts";
import { unique, parse } from "../../common/validation";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { ServerResponse } from "node:http";
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
const derive = promisify(scrypt);
function token(cookie = "") {
  return hash(
    cookie.match(/(?:^|; *)hp_session=([a-f0-9]{64})(?:;|$)/)?.[1] || "",
  );
}
@Injectable()
export class AuthService {
  constructor(private readonly db: PrismaService) {}
  async owner(cookie: string) {
    const session = await this.db.session.findUnique({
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

  async login(data: unknown, res: ServerResponse) {
    const { email, password } = parse(credentials, data);
    const user = await this.db.user.findUnique({ where: { email } });
    const [salt, key] = (user?.passwordHash ?? "dummy:").split(":");
    const actual = (await derive(password, salt, 64)) as Buffer;
    if (!user || !timingSafeEqual(actual, Buffer.from(key, "hex")))
      throw new UnauthorizedException("Email hoặc mật khẩu chưa đúng.");
    return this.issue(user.id, res);
  }

  async register(data: unknown, res: ServerResponse) {
    const { email, password, sample } = parse(credentials, data);
    const salt = randomBytes(16).toString("hex");
    const key = (await derive(password, salt, 64)) as Buffer;
    const user = await this.db.user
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
    await this.db.session.create({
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

  async logout(cookie: string, res: ServerResponse) {
    await this.db.session.deleteMany({ where: { tokenHash: token(cookie) } });
    res.setHeader(
      "Set-Cookie",
      "hp_session=; Path=/api; HttpOnly; SameSite=Strict; Max-Age=0",
    );
    return { ok: true };
  }
}
