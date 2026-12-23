import { Module, Global } from "@nestjs/common";
import { PrismaService } from "./infrastructure/database/prisma.service";
import { AuthModule } from "./modules/auth/auth.module";
import { RoomsModule } from "./modules/rooms/rooms.module";
@Global()
@Module({ providers: [PrismaService], exports: [PrismaService] })
class DatabaseModule {}
@Module({ imports: [DatabaseModule, AuthModule, RoomsModule] })
export class AppModule {}
