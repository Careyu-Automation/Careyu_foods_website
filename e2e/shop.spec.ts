import { test, expect } from "@playwright/test";

test("shopper can open a flavour and add it", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /sweet corn/i })).toBeVisible();
  await page.goto("/shop");
  await page.getByRole("button", { name: "Add" }).first().click();
  await expect(page.getByRole("dialog", { name: "Cart" })).toBeVisible();
});
