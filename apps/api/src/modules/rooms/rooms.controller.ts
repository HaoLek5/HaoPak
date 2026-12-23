import { Controller, Get, Post, Body, Headers } from "@nestjs/common";
import { AuthService } from "../auth/auth.service";
import { RoomsService } from "./rooms.service";
import { change } from "@haopak/contracts";
import { parse } from "../../common/validation";
@Controller("rooms")
export class RoomsController {
  constructor(
    private readonly auth: AuthService,
    private readonly rooms: RoomsService,
  ) {}
  @Get() async list(@Headers("cookie") cookie: string) {
    return this.rooms.list(await this.auth.owner(cookie));
  }
  @Post() async save(@Headers("cookie") cookie: string, @Body() body: unknown) {
    return this.rooms.save(await this.auth.owner(cookie), parse(change, body));
  }
}
