import { Injectable } from "@nestjs/common";
import { PrismaClient } from "@haopak/database";
@Injectable()
export class PrismaService extends PrismaClient {
  async onModuleInit() {
    await this.$connect();
  }
  async onModuleDestroy() {
    await this.$disconnect();
  }
}
