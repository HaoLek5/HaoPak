import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { ServerResponse } from "node:http";
async function bootstrap() {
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
