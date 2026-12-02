import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { services } from "../../src/config/navigation";

test("homepage identifies the agency, links all five services and opens the quote route", async ({
  page,
}) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  expect(response?.headers()["x-content-type-options"]).toBe("nosniff");
  await expect(page).toHaveTitle(
    "BeyondBravion | Brand Design, Websites & Digital Marketing",
  );
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Brand identity. Web design.",
  );
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
  await expect(page.getByRole("contentinfo")).toContainText(
    "Elevating Brands, Empowering Business",
  );
  await page.getByRole("link", { name: "Explore services" }).click();
  await expect(page).toHaveURL(/#services$/);
  const region = page.getByRole("region", { name: "Our services" });
  for (const { href, label } of services) {
    await expect(
      region.getByRole("link", { name: new RegExp(label) }),
    ).toHaveAttribute("href", href);
  }
  await page
    .getByRole("main")
    .getByRole("link", { name: "Get a Quote" })
    .click();
  await expect(page).toHaveURL(/\/get-a-quote$/);
});

test("the homepage reflows at all five design widths", async ({ page }) => {
  await page.goto("/");
  for (const width of [320, 375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.evaluate(() => document.fonts.ready);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
});

test("FAQ disclosure and homepage motion respect accessibility preferences", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const first = page
    .getByRole("region", { name: "Project questions" })
    .locator("summary")
    .first();
  await first.focus();
  await page.keyboard.press("Enter");
  await expect(
    page.getByText("Yes. Share your logo", { exact: false }),
  ).toBeVisible();
  await expect(page.locator(".hero-glass img")).toHaveCSS(
    "animation-name",
    "none",
  );
  await expect(page.locator(".hero-title span").first()).toHaveCSS(
    "animation-name",
    "none",
  );
});

test.describe("homepage accessibility", () => {
  test.use({ reducedMotion: "reduce" });

  for (const { state, width } of [
    { state: "collapsed", width: 375 },
    { state: "expanded", width: 1280 },
  ]) {
    test(`full page with ${state} answers at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/");
      await page.evaluate(() => document.fonts.ready);
      const questions = page.locator(".home-faq");
      if (state === "expanded") {
        for (const summary of await questions.locator("summary").all()) {
          await summary.click();
        }
      }
      await expect(questions.locator("details[open]")).toHaveCount(
        state === "expanded" ? 4 : 0,
      );
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(violations).toEqual([]);
    });
  }
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("renders content, service links and native FAQs", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page
      .getByText("What should we include in a project brief?", { exact: true })
      .click();
    await expect(
      page.getByText("Tell us about your business,", { exact: false }),
    ).toBeVisible();
    await page
      .getByRole("region", { name: "Our services" })
      .getByRole("link", { name: /Website Maintenance/ })
      .click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Website Maintenance",
    );
  });
});
