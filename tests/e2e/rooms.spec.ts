import { test, expect } from "@playwright/test";
test("Nhận khách, ghi thu và đối chiếu công nợ", async ({ page }) => {
  await page.goto("/");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const go = async (name: string) => {
    await page.getByRole("link", { name, exact: true }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  };
  const email = crypto.randomUUID() + "@example.test";
  const password = crypto.randomUUID();
  await page.getByText("Lần đầu sử dụng? Tạo tài khoản").click();
  await expect(
    page.getByRole("heading", { name: "Tạo tài khoản" }),
  ).toBeVisible();
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Mật khẩu").fill(password);
  await button("Tạo tài khoản").click();
  await expect(page.locator(".room")).toHaveCount(12);
  await go("Tổng quan");
  await go("Phòng thuê");
  await button("Thêm phòng").click();
  await page.getByLabel("Mã phòng").fill("101");
  await button("Lưu phòng").click();
  await expect(page.getByRole("dialog").getByRole("alert")).toBeVisible();
  await page.getByLabel("Mã phòng").fill("104A");
  await button("Lưu phòng").click();
  await page.locator(".room").filter({ hasText: "104A" }).click();
  await page.getByLabel("Tên khách nhận phòng").fill("Khách thử");
  await button("Nhận phòng").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await go("Khách thuê");
  await page.getByRole("searchbox").fill("Khách thử");
  await page.locator(".rows button").click();
  await page.getByLabel("Số tiền thu thêm (đ)").fill("1000000");
  await button("Ghi nhận thanh toán").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await go("Công nợ");
  await page.goto("/#cong-no");
  await expect(page).toHaveURL(/\/debts$/);
  await page.reload();
  const row = page.locator(".rows button").filter({ hasText: "104A" });
  await expect(row).toContainText("2.000.000");
  await row.click();
  await button("Ghi nhận thanh toán").click();
  await expect(row).toHaveCount(0);
  await button("Đăng xuất").click();
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Mật khẩu").fill(password);
  await button("Đăng nhập").click();
  await go("Phòng thuê");
  await expect(page.locator(".room")).toHaveCount(13);
});
