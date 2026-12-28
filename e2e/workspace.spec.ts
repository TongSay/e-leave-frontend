import { test, expect, Page } from "@playwright/test";
async function signin(page: Page, name = "dara") {
  await page.addInitScript(() => sessionStorage.setItem("logout", "1"));
  await page.goto("/");
  await page.locator("input[type=email]").fill(name + "@example.test");
  await page.locator("input[type=password]").fill(process.env.SEED_PASSWORD!);
  await page.locator("form ion-button").first().click();
  await expect(page.locator(".hero")).toBeVisible({ timeout: 20000 });
}
test("sign in, request form, history and sign out", async ({ page }) => {
  await signin(page);
  await page.locator(".hero .black").click();
  await expect(page.locator("ion-modal ion-textarea")).toBeVisible();
  await page.locator("ion-modal ion-header ion-button").click();
  await page.locator(".side ion-item").filter({ hasText: "My Leave" }).click();
  await expect(page.locator(".balances ion-card")).toHaveCount(8);
  await page.locator(".requests ion-item").first().click();
  await expect(page.locator("ion-modal")).toContainText("Approval workflow");
  await page.locator("ion-modal ion-header ion-button").click();
  await page.locator(".exit").click();
  await expect(page.locator("input[type=email]")).toBeVisible();
});
test("keyboard accessible appearance and Khmer switch", async ({ page }) => {
  await signin(page);
  const toggle = page.locator("button[aria-label=Appearance]");
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveClass(/ion-palette-dark/);
  await page.locator(".lang").click();
  await expect(page.locator("h1")).toHaveText("ផ្ទាំងគ្រប់គ្រង");
});
test("mobile menu and attendance", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await signin(page);
  await page.locator("ion-menu-button").click();
  await page.locator(".side ion-item").filter({ hasText: "Attendance" }).click();
  await expect(page.locator(".history ion-item")).toHaveCount(31);
  await expect(page.locator("main")).toBeVisible();
});
test("dashboard balance cards fit an iPhone-sized viewport", async ({ page }) => {
  await page.setViewportSize({ width: 440, height: 956 });
  await signin(page);
  const cardsFitViewport = await page.locator(".balances ion-card").evaluateAll((cards) =>
    cards.every((card) => {
      const native = card.shadowRoot?.querySelector<HTMLElement>("[part=native]");
      return (
        !!native &&
        native.scrollWidth <= native.clientWidth &&
        card.getBoundingClientRect().right <= window.innerWidth
      );
    }),
  );
  expect(cardsFitViewport).toBe(true);
});
test("notification bell shows the unread count badge", async ({ page }) => {
  test.setTimeout(60000);
  await signin(page);
  const badge = page.locator(".notification-wrap ion-badge"),
    bell = page.getByRole("button", { name: /^Notifications,/ }),
    sideBadge = page
      .locator(".side ion-item")
      .filter({ hasText: /^Notifications/ })
      .locator("ion-badge");
  await expect(bell).toBeVisible();
  await expect(badge).toHaveCount(await sideBadge.count());
  if (await badge.count()) {
    const count = (await badge.innerText()).trim();
    expect(count).toMatch(/^(\d+|99\+)$/);
    await expect(bell).toHaveAttribute("aria-label", `Notifications, ${count}`);
  }
});
test("unit manager inbox", async ({ page }) => {
  await signin(page, "sok");
  await page.locator(".side ion-item").filter({ hasText: "Approvals" }).click();
  await expect(page.locator(".requests h2")).toHaveText("Approvals");
});
for (const account of ["dara", "sok", "lina", "admin"])
  test(`${account} can use the QR terminal`, async ({ page }) => {
    test.setTimeout(60000);
    await signin(page, account);
    await page.locator(".side ion-item").filter({ hasText: "QR Code" }).click();
    await expect(page.getByRole("heading", { name: "Today's attendance" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Terminal QR" })).toBeVisible();
    await expect(page.locator("main img")).toHaveAttribute("src", /^data:image\/png/, {
      timeout: 20000,
    });
    await expect(page.getByRole("button", { name: "Save QR" })).toBeEnabled();
    await expect(page.getByRole("button", { name: "Print QR" })).toBeEnabled();
  });
