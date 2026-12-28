import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
for (const width of [1360, 390])
  test(`employee CRUD, filters and multiple roles at ${width}px`, async ({ page }) => {
    test.setTimeout(110000);
    await page.setViewportSize({ width, height: 850 });
    await page.addInitScript(() => sessionStorage.setItem("logout", "1"));
    await page.goto("/#/Employees");
    await page.locator("input[type=email]").fill("admin@example.test");
    await page.locator("input[type=password]").fill(process.env.SEED_PASSWORD!);
    await page.locator("form ion-button").first().click();
    const name = "QA " + Date.now(),
      email = "staff" + Date.now() + "@example.test";
    const directory = page.locator(".staff"),
      modal = page.locator("ion-modal.staff-dialog:visible"),
      search = directory.locator("input[type=search]");
    const row = directory.locator(".record").filter({ hasText: name });
    const commit = async () => {
      await modal.locator(".commit").click();
      await expect(modal).toHaveCount(0, { timeout: 10000 });
    };
    await directory.locator(".add").click();
    await modal.locator(".commit").click();
    await expect(modal.locator("ion-text[role=alert]")).toBeVisible();
    const fields = modal.locator("ion-input input");
    for (const [i, value] of [name, email, "Analyst", randomUUID()].entries())
      await fields.nth(i).fill(value);
    for (const [i, value] of ["Finance", "Accounting", "Phnom Penh", "Sen Sok"].entries()) {
      await modal.locator(".lov ion-button").nth(i).click();
      const panel = page.locator(".lov-panel:visible");
      await panel.locator("ion-item").filter({ hasText: value }).click();
      await expect(panel).toHaveCount(0);
    }
    await modal.locator("ion-checkbox").filter({ hasText: "Auditor" }).click();
    await commit();
    await expect(row.locator(".tags span")).toHaveCount(2);
    await search.fill(email);
    await expect(directory.locator(".record")).toHaveCount(1);
    await search.fill("missing@example.test");
    await expect(directory.locator(".empty")).toBeVisible();
    await directory.locator(".empty ion-button").click();
    const filter = async (i: number, text: string) => {
      await directory.locator("ion-select").nth(i).click();
      const menu = page.locator("ion-select-popover:visible");
      await menu.getByText(text, { exact: true }).click();
      await expect(menu).toHaveCount(0);
    };
    await filter(0, "Accounting");
    await filter(1, "Auditor");
    await filter(2, "Active");
    await expect(row).toBeVisible();
    await row.locator(".tools ion-button").first().click();
    await expect(modal).toContainText("Employee, Auditor");
    await modal.locator("ion-footer ion-button").last().click();
    await fields.nth(2).fill("Analyst II");
    await modal.locator("ion-toggle").click();
    await commit();
    await expect(row).toHaveCount(0);
    await filter(2, "Inactive");
    await expect(row).toContainText("Analyst II");
    await row.locator(".tools ion-button").last().click();
    await commit();
    await expect(row).toHaveCount(0);
  });
