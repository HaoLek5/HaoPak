import { z } from "zod";
export const credentials = z.object({
  email: z.string().trim().email().max(254).toLowerCase(),
  password: z.string().min(8).max(128),
  sample: z.boolean().optional(),
});
export const change = z.discriminatedUnion("type", [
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
export type Change = z.infer<typeof change>;
export type Credentials = z.infer<typeof credentials>;
export type Room = {
  id: string;
  version: number;
  code: string;
  floor: number;
  name: string;
  paid: number;
  rent: number;
};
export type Snapshot = { email: string; house: string; rooms: Room[] };
