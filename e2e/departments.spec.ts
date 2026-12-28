import { test, expect } from "@playwright/test";
for (const width of [1360, 390])
  test(`Division and department search, validation and reset at ${width}px`, async ({ page }) => {
    test.setTimeout(35000);
    await page.setViewportSize({ width, height: 850 });
    await page.addInitScript(() => sessionStorage.setItem("logout", "1"));
    await page.goto("/#/Department");
    {
      await page.locator("input[type=email]").fill("admin@example.test");
      await page.locator("input[type=password]").fill(process.env.SEED_PASSWORD!);
      await page.locator("form ion-button").first().click();
    }
    const division = page.locator(".lov ion-button").first(),
      department = page.locator(".lov ion-button").last(),
      show = page.locator(".finder>ion-button");
    const panel = page.locator(".lov-panel:visible");
    const search = panel.locator("input");
    const choose = async (text: string) => {
      await panel.locator("ion-item").filter({ hasText: text }).click();
      await expect(panel).toHaveCount(0);
    };
    await expect(department.locator("button")).toBeDisabled();
    await expect(page.locator(".create-location")).toBeVisible();
    await show.click();
    await expect(page.getByText("Please select a division")).toBeVisible();
    await division.click();
    await search.fill("techNO");
    await expect(panel.locator("ion-item")).toHaveCount(1);
    await choose("Information Technology");
    await expect(department.locator("button")).toBeEnabled();
    await show.click();
    await expect(page.getByText("Please select a department")).toBeVisible();
    await department.click();
    await expect(panel.getByText("All Departments")).toBeVisible();
    await expect(panel.getByText("Accounting")).toHaveCount(0);
    await search.fill("unknown");
    await expect(panel.getByText("No matches found")).toBeVisible();
    await search.fill("infra");
    await choose("IT Infrastructure");
    await show.click();
    await expect(page.locator(".branch-list ion-item")).toHaveCount(1);
    await division.click();
    await choose("Finance");
    await expect(department).toContainText("Select Department");
    await department.click();
    await expect(panel.getByText("IT Infrastructure")).toHaveCount(0);
    await choose("All Departments");
    await show.click();
    await expect(page.locator(".branch-list ion-item")).toHaveCount(4);
    await page.locator(".finder .link").click();
    await expect(division).toContainText("Select Division");
    await expect(department.locator("button")).toBeDisabled();
  });
for (const width of [1360, 390])
  test(`administrator manages divisions and departments at ${width}px`, async ({ page }) => {
    test.setTimeout(100000);
    await page.setViewportSize({ width, height: 830 });
    await page.addInitScript(() => sessionStorage.setItem("logout", "1"));
    await page.goto("/#/Department");
    await page.locator("input[type=email]").fill("admin@example.test");
    await page.locator("input[type=password]").fill(process.env.SEED_PASSWORD!);
    await page.locator("form ion-button").first().click();
    const id = Date.now(),
      division = "Test " + id,
      renamed = "Updated " + id,
      department = "Branch " + id,
      updated = "Renamed " + id;
    const tabs = page.locator(".directory-head ion-segment-button"),
      modal = page.locator(".directory-dialog:visible");
    async function save(value?: string) {
      if (value) await modal.locator("ion-input input").fill(value);
      await modal.locator(".commit").click();
      await expect(modal).toHaveCount(0);
    }
    const action = (label: string) =>
      page.getByRole("button", { name: label, exact: true }).click();
    await tabs.last().click();
    await page.locator(".create-location").click();
    await save(division);
    await action("Edit division: " + division);
    await save(renamed);
    await action("Add department: " + renamed);
    await save(department);
    await tabs.first().click();
    await action("Edit department: " + department);
    await modal.locator(".lov ion-button").click();
    const panel = page.locator(".lov-panel:visible");
    await panel.locator("input").fill("Operations");
    await panel.locator("ion-item").filter({ hasText: "Operations" }).click();
    await expect(panel).toHaveCount(0);
    await save(updated);
    await expect(page.locator(".branch-list ion-item").filter({ hasText: updated })).toContainText(
      "Operations",
    );
    await action("Delete department: " + updated);
    await save();
    await expect(page.getByText(updated)).toHaveCount(0);
    await tabs.last().click();
    await action("Delete division: " + renamed);
    await save();
    await expect(page.getByText(renamed)).toHaveCount(0);
  });
