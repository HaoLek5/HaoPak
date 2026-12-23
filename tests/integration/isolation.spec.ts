import { test, expect } from "@playwright/test";
test("Hai chủ độc lập và phiên đã thu hồi", async ({ playwright, baseURL }) => {
  const make = () =>
    playwright.request.newContext({
      baseURL,
      extraHTTPHeaders: { Origin: baseURL! },
    });
  const a = await make(),
    b = await make();
  const register = async (client: typeof a, sample: boolean) => {
    const result = await client.post("/api/register", {
      data: {
        email: crypto.randomUUID() + "@example.test",
        password: crypto.randomUUID(),
        sample,
      },
    });
    expect(result.status()).toBe(201);
  };
  expect((await a.get("/api/rooms")).status()).toBe(401);
  await register(a, true);
  await register(b, false);
  const list = async (client: typeof a) =>
    (await (await client.get("/api/rooms")).json()).rooms;
  const room = (await list(a))[0];
  expect(await list(b)).toEqual([]);
  expect(
    (
      await b.post("/api/rooms", {
        data: { type: "create", code: room.code, floor: 1, rent: 10000 },
      })
    ).ok(),
  ).toBeTruthy();
  const data = {
    type: "collect",
    id: room.id,
    amount: 1000,
    version: room.version,
  };
  expect((await b.post("/api/rooms", { data })).status()).toBe(409);
  expect((await a.post("/api/rooms", { data })).ok()).toBeTruthy();
  expect((await a.post("/api/rooms", { data })).status()).toBe(409);
  expect((await list(a))[0].paid).toBe(1000);
  expect((await list(b))[0].paid).toBe(0);
  const state = await a.storageState();
  await a.post("/api/logout", { data: {} });
  const old = await playwright.request.newContext({
    baseURL,
    storageState: state,
  });
  expect((await old.get("/api/rooms")).status()).toBe(401);
  await Promise.all([a.dispose(), b.dispose(), old.dispose()]);
});
