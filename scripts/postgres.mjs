import { existsSync, writeFileSync, unlinkSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
const bin = process.env.PG_BIN || "C:/Program Files/PostgreSQL/16/bin";
const dir = ".local-pg";
const run = (exe, ...args) =>
  execFileSync(join(bin, exe + ".exe"), args, { stdio: "inherit" });
if (process.argv[2] === "stop") run("pg_ctl", "-D", dir, "stop");
else {
  if (!existsSync(".env") && !existsSync(dir)) {
    const pw = randomBytes(32).toString("hex");
    writeFileSync(".env.pgpass", pw, { flag: "wx" });
    try {
      run(
        "initdb",
        "-D",
        dir,
        "-U",
        "haopak",
        "-A",
        "scram-sha-256",
        "--pwfile=.env.pgpass",
        "--encoding=UTF8",
        "--locale=C",
      );
      writeFileSync(
        ".env",
        "DATABASE_URL=postgresql://haopak:" +
          pw +
          "@127.0.0.1:55432/postgres?schema=public\n",
        { flag: "wx" },
      );
    } finally {
      unlinkSync(".env.pgpass");
    }
  }
  if (!existsSync(dir) || !existsSync(".env"))
    throw Error("Kiểm tra .env và .local-pg");
  try {
    run("pg_ctl", "-D", dir, "status");
  } catch {
    run(
      "pg_ctl",
      "-D",
      dir,
      "-l",
      dir + "/server.log",
      "-o",
      "-p 55432 -h 127.0.0.1",
      "start",
    );
  }
}
