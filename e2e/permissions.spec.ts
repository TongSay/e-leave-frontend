import { test, expect, type Page } from "@playwright/test";
async function login(page: Page, email: string) {
  await page.addInitScript(() => sessionStorage.setItem("logout", "1"));
  await page.goto("/");
  await page.locator("input[type=email]").fill(email + "@example.test");
  await page.locator("input[type=password]").fill(process.env.SEED_PASSWORD!);
  await page.locator("form ion-button").first().click();
  await expect(page.locator(".hero")).toBeVisible();
}
test("employee has no permissions management", async ({ page }) => {
  await login(page, "dara");
  await expect(page.locator(".side ion-item").filter({ hasText: "Permissions" })).toHaveCount(0);
});
for (const width of [1360, 390])
  test(`permission CRUD at ${width}px`, async ({ page }) => {
    test.setTimeout(45000);
    await page.setViewportSize({ width, height: 850 });
    await login(page, "admin");
    const go = async (label: string) => {
      if (width === 390) await page.locator("ion-menu-button").click();
      await page.locator(".side ion-item").filter({ hasText: label }).click();
    };
    await go("Permissions");
    const modal = page.locator(".permission-dialog:visible");
    const name = "Test Permission " + Date.now(),
      renamed = name + " Updated";
    const field = modal.locator("ion-input input"),
      save = modal.locator(".commit");
    await expect(
      page.getByRole("button", { name: "Delete permission: Approvals", exact: true }),
    ).toBeDisabled();
    await page.locator(".add-permission").click();
    await field.fill("Reports");
    await save.click();
    await expect(modal.getByRole("alert")).toContainText("Select at least one action");
    await modal.locator("ion-toggle").first().click();
    await save.click();
    await expect(modal.getByRole("alert")).toContainText("Permission name already exists");
    await field.fill(name);
    await modal.locator("textarea").first().fill("Test description");
    await save.click();
    await expect(modal).toHaveCount(0);
    await page.locator(".tools input[type=search]").fill(name);
    await expect(page.locator(".record")).toHaveCount(1);
    await page.getByRole("button", { name: "Edit permission: " + name, exact: true }).click();
    await expect(modal.locator("ion-toggle").first()).toHaveJSProperty("checked", true);
    await field.fill(renamed);
    await save.click();
    await expect(modal).toHaveCount(0);
    await page.locator(".permissions-page ion-segment-button").last().click();
    await expect(page.locator("ion-toggle").filter({ hasText: renamed })).toHaveCount(1);
    await go("Roles");
    await page.locator(".add-role").click();
    await expect(page.locator(".role-dialog ion-toggle").filter({ hasText: renamed })).toHaveCount(
      1,
    );
    await page.locator(".role-dialog ion-button").first().click();
    await expect(page.locator(".role-dialog:visible")).toHaveCount(0);
    await go("Permissions");
    await page.getByRole("button", { name: "Delete permission: " + renamed, exact: true }).click();
    await expect(modal).toContainText(renamed);
    await save.click();
    await expect(modal).toHaveCount(0);
    await expect(page.locator(".record").filter({ hasText: renamed })).toHaveCount(0);
  });
