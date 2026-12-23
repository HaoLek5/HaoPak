import { Controller, Post, Body, Res, Headers } from "@nestjs/common";
import { ServerResponse } from "node:http";
import { AuthService } from "./auth.service";
@Controller()
export class AuthController {
  constructor(private readonly service: AuthService) {}
  @Post("register") register(
    @Body() body: unknown,
    @Res({ passthrough: true }) res: ServerResponse,
  ) {
    return this.service.register(body, res);
  }
  @Post("login") login(
    @Body() body: unknown,
    @Res({ passthrough: true }) res: ServerResponse,
  ) {
    return this.service.login(body, res);
  }
  @Post("logout") logout(
    @Headers("cookie") cookie: string,
    @Res({ passthrough: true }) res: ServerResponse,
  ) {
    return this.service.logout(cookie, res);
  }
}
