const test = require("node:test");
const assert = require("node:assert/strict");
const { RoomsService } = require("../dist/modules/rooms/rooms.service");
const owner = {
  email: "test@example.test",
  space: { id: "scope-A", name: "A" },
};
const command = { type: "collect", id: "101", version: 3, amount: 1000 };
for (const [title, room, cmd] of [
  ["Không thu phòng trống", { name: "", paid: 0, rent: 1000 }, command],
  ["Không thu vượt số nợ", { name: "A", paid: 1, rent: 1000 }, command],
  [
    "Không nhận khách vào phòng đã thuê",
    { name: "A" },
    { ...command, type: "occupy", name: "B" },
  ],
]) {
  test(title, async () => {
    const service = new RoomsService({
      find: async () => room,
      update: () => assert.fail("Phát sinh ghi ngoài dự kiến"),
    });
    await assert.rejects(service.save(owner, cmd), (e) => e.status === 400);
  });
}
test("Không ghi đè khi phòng vừa được cập nhật", async () => {
  const service = new RoomsService({
    find: async () => ({ name: "A", paid: 0, rent: 1000 }),
    update: async (where) => {
      assert.deepEqual(where, {
        workspaceId: "scope-A",
        id: "101",
        version: 3,
      });
      return { count: 0 };
    },
  });
  await assert.rejects(service.save(owner, command), (e) => e.status === 409);
});
