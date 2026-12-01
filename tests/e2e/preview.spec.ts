import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("serves the branded development page with indexing disabled", async ({
  page,
}) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  expect(response?.headers()["x-content-type-options"]).toBe("nosniff");
  await expect(page).toHaveTitle("BeyondBravion | Development preview");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Elevating Brands, Empowering Business",
  );
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
  const logo = page.getByRole("img", { name: "BeyondBravion" });
  await expect
    .poll(() => logo.evaluate((el) => (el as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0);
});

test("reflows across the five SDD viewport widths", async ({ page }) => {
  await page.goto("/");
  for (const width of [320, 375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    await page.evaluate(() => document.fonts.ready);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      `viewport ${width}px`,
    ).toBeLessThanOrEqual(width);
  }
});

test("passes automated WCAG checks on the preview", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});
