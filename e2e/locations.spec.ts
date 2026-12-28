import { test, expect } from "@playwright/test";
for (const width of [1360, 390])
  test(`Region and branch search, validation and reset at ${width}px`, async ({ page }) => {
    test.setTimeout(35000);
    await page.setViewportSize({ width, height: 850 });
    await page.addInitScript(() => sessionStorage.setItem("logout", "1"));
    await page.goto("/#/Branch%20directory");
    {
      await page.locator("input[type=email]").fill("admin@example.test");
      await page.locator("input[type=password]").fill(process.env.SEED_PASSWORD!);
      await page.locator("form ion-button").first().click();
    }
    const region = page.locator(".lov ion-button").first(),
      branch = page.locator(".lov ion-button").last(),
      show = page.locator(".finder>ion-button");
    const panel = page.locator(".lov-panel:visible");
    const search = panel.locator("input");
    const choose = async (text: string) => {
      await panel.locator("ion-item").filter({ hasText: text }).click();
      await expect(panel).toHaveCount(0);
    };
    await expect(branch.locator("button")).toBeDisabled();
    await expect(page.locator(".create-location")).toBeVisible();
    await show.click();
    await expect(page.getByText("Please select a region")).toBeVisible();
    await region.click();
    await search.fill("phNoM");
    await expect(panel.locator("ion-item")).toHaveCount(1);
    await choose("Phnom Penh");
    await expect(branch.locator("button")).toBeEnabled();
    await show.click();
    await expect(page.getByText("Please select a branch")).toBeVisible();
    await branch.click();
    await expect(panel.getByText("All Branches")).toBeVisible();
    await expect(panel.getByText("Puok")).toHaveCount(0);
    await search.fill("unknown");
    await expect(panel.getByText("No matches found")).toBeVisible();
    await search.fill("sen");
    await choose("Sen Sok");
    await show.click();
    await expect(page.locator(".branch-list ion-item")).toHaveCount(1);
    await region.click();
    await choose("Siem Reap");
    await expect(branch).toContainText("Select Branch");
    await branch.click();
    await expect(panel.getByText("Sen Sok")).toHaveCount(0);
    await choose("All Branches");
    await show.click();
    await expect(page.locator(".branch-list ion-item")).toHaveCount(4);
    await page.locator(".finder .link").click();
    await expect(region).toContainText("Select Region");
    await expect(branch.locator("button")).toBeDisabled();
  });
for (const width of [1360, 390])
  test(`administrator manages regions and branches at ${width}px`, async ({ page }) => {
    test.setTimeout(100000);
    await page.setViewportSize({ width, height: 830 });
    await page.addInitScript(() => sessionStorage.setItem("logout", "1"));
    await page.goto("/#/Branch%20directory");
    await page.locator("input[type=email]").fill("admin@example.test");
    await page.locator("input[type=password]").fill(process.env.SEED_PASSWORD!);
    await page.locator("form ion-button").first().click();
    const id = Date.now(),
      region = "Test " + id,
      renamed = "Updated " + id,
      branch = "Branch " + id,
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
    await save(region);
    await action("Edit region: " + region);
    await save(renamed);
    await action("Add branch: " + renamed);
    await save(branch);
    await tabs.first().click();
    await action("Edit branch: " + branch);
    await modal.locator(".lov ion-button").click();
    const panel = page.locator(".lov-panel:visible");
    await panel.locator("input").fill("Kandal");
    await panel.locator("ion-item").filter({ hasText: "Kandal" }).click();
    await expect(panel).toHaveCount(0);
    await save(updated);
    await expect(page.locator(".branch-list ion-item").filter({ hasText: updated })).toContainText(
      "Kandal",
    );
    await action("Delete branch: " + updated);
    await save();
    await expect(page.getByText(updated)).toHaveCount(0);
    await tabs.last().click();
    await action("Delete region: " + renamed);
    await save();
    await expect(page.getByText(renamed)).toHaveCount(0);
  });
