import { BadRequestException, ConflictException } from "@nestjs/common";
import { Prisma } from "@haopak/database";
import { z } from "zod";
export function parse<T>(schema: z.ZodType<T>, data: unknown) {
  const result = schema.safeParse(data);
  if (!result.success)
    throw new BadRequestException("Kiểm tra lại dữ liệu đã nhập.");
  return result.data;
}
export function unique(error: unknown, message: string): never {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  )
    throw new ConflictException(message);
  throw error;
}
