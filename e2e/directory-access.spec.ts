import { test, expect } from "@playwright/test";
for (const [account, path] of [
  ["dara", "Department"],
  ["sok", "Branches"],
  ["lina", "Branch%20directory"],
  ["admin", "Department"],
] as const) {
  test(`directory navigation for ${account}`, async ({ page }) => {
    test.setTimeout(65000);
    await page.addInitScript(() => sessionStorage.setItem("logout", "1"));
    await page.goto("/#/" + path);
    await page.locator("input[type=email]").fill(account + "@example.test");
    await page.locator("input[type=password]").fill(process.env.SEED_PASSWORD!);
    await page.locator("form ion-button").first().click();
    const links = page.locator(".side ion-item").filter({ hasText: /^(Department|Branches)$/ });
    if (account === "admin") {
      await expect(page.locator(".create-location")).toBeVisible({ timeout: 25000 });
      await expect(links).toHaveCount(2);
      await links.filter({ hasText: "Branches" }).click();
      await expect(page.locator(".create-location")).toContainText("Add branch");
    } else {
      await expect(page).toHaveURL(/#\/Dashboard$/, { timeout: 25000 });
      await expect(page.locator(".hero")).toBeVisible({ timeout: 25000 });
      await expect(links).toHaveCount(0);
      await expect(page.locator(".finder")).toHaveCount(0);
    }
  });
}
