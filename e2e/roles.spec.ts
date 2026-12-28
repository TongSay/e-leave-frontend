import { test, expect, type Page } from "@playwright/test";
async function login(page: Page, account: string) {
  await page.addInitScript(() => sessionStorage.setItem("logout", "1"));
  await page.goto("/");
  await page.locator("input[type=email]").fill(account + "@example.test");
  await page.locator("input[type=password]").fill(process.env.SEED_PASSWORD!);
  await page.locator("form ion-button").first().click();
  await expect(page.locator(".hero")).toBeVisible();
}
test("employee does not have role management", async ({ page }) => {
  await login(page, "dara");
  await expect(page.locator(".side ion-item").filter({ hasText: /^Roles$/ })).toHaveCount(0);
});
for (const width of [1360, 390])
  test(`role CRUD at ${width}px`, async ({ page }) => {
    test.setTimeout(35000);
    await page.setViewportSize({ width, height: 850 });
    await login(page, "admin");
    if (width < 1010) await page.locator("ion-menu-button").click();
    await page.locator(".side ion-item").filter({ hasText: "Roles" }).click();
    const modal = page.locator(".role-dialog:visible");
    const name = "Test Role " + Date.now(),
      renamed = name + " Updated";
    const field = modal.locator("ion-input input"),
      save = modal.locator(".commit");
    await expect(
      page.getByRole("button", { name: "Delete role: Employee", exact: true }),
    ).toBeDisabled();
    await page.locator(".add-role").click();
    await field.fill("Employee");
    await save.click();
    await expect(modal.getByRole("alert")).toContainText("Role name already exists");
    await field.fill(name);
    await modal.locator("ion-toggle").first().click();
    await save.click();
    await expect(modal).toHaveCount(0);
    await page.locator(".tools input[type=search]").fill(name);
    await expect(page.locator(".record")).toHaveCount(1);
    await page.getByRole("button", { name: "Edit role: " + name, exact: true }).click();
    await expect(modal.locator("ion-toggle").first()).toHaveJSProperty("checked", true);
    await field.fill(renamed);
    await save.click();
    await expect(modal).toHaveCount(0);
    await page.getByRole("button", { name: "Delete role: " + renamed, exact: true }).click();
    await expect(modal).toContainText(renamed);
    await save.click();
    await expect(modal).toHaveCount(0);
    await expect(page.locator(".record").filter({ hasText: renamed })).toHaveCount(0);
  });
