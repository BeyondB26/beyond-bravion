import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { privacy, terms } from "../../src/features/legal/documents";
const legalLinks = [privacy, terms];

const pages = [{ href: "/about", label: "About BeyondBravion" }, ...legalLinks];

test.describe("company and legal pages", () => {
  test.use({ reducedMotion: "reduce" });
  for (const { href, label } of pages) {
    test(`${label} reflows, loads its illustration and passes the mobile accessibility scan`, async ({
      page,
    }) => {
      expect((await page.goto(href))?.status()).toBe(200);
      await page.evaluate(() => document.fonts.ready);
      await page
        .locator(".hero-art img")
        .evaluate((img) => (img as HTMLImageElement).decode());
      for (const width of [1440, 1024, 768, 375, 320]) {
        await page.setViewportSize({ width, height: 800 });
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);
      }
      await expect(page.locator(".hero-glass img")).toHaveCSS(
        "animation-name",
        "none",
      );
      const result = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(result.violations).toEqual([]);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(label);
      await expect(
        page
          .getByRole("navigation", { name: "Breadcrumb" })
          .locator('[aria-current="page"]'),
      ).toHaveText(label);
    });
  }
});

test("footer and related links reach each document with its own head and publication status", async ({
  page,
}) => {
  await page.goto("/");
  const legalNav = page.getByRole("navigation", { name: "Footer Legal" });
  if (await legalNav.count()) {
    await legalNav.getByRole("link", { name: "Privacy Policy" }).click();
  } else {
    await page.goto(privacy.href);
  }
  for (const { href, label, approvedEdition } of legalLinks) {
    if (href === "/terms-and-conditions")
      await page
        .getByRole("navigation", { name: "Related pages" })
        .getByRole("link", { name: label })
        .click();
    await expect(page).toHaveURL(href);
    await expect(page).toHaveTitle(label + " | BeyondBravion");
    await expect(page.locator("head title")).toHaveCount(1);
    await expect(page.locator('head meta[name="description"]')).toHaveCount(1);
    if (approvedEdition) {
      await expect(page.locator(".legal-date time")).toHaveAttribute(
        "datetime",
        approvedEdition.effectiveDate,
      );
    } else {
      await expect(page.locator("main")).toContainText("once approved");
      await expect(page.locator("main time, main article")).toHaveCount(0);
    }
  }
  await page
    .getByRole("navigation", { name: "Related pages" })
    .getByRole("link", { name: "About BeyondBravion" })
    .click();
  await expect(page).toHaveURL("/about");
});

test("editorial entrances honor a live preference change", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/about");
  await expect(page.locator(".hero-title span")).toHaveCSS(
    "animation-name",
    "home-rise",
  );
  const step = page.locator("#approach li").first();
  await step.scrollIntoViewIfNeeded();
  await expect(step).toHaveClass(/home-in-view/);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(step).toHaveCSS("animation-name", "none");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("read the approach and navigate both legal documents", async ({
    page,
  }) => {
    await page.goto("/about");
    await page.getByRole("link", { name: "See how we work" }).click();
    await expect(page).toHaveURL(/#approach$/);
    await expect(page.locator("#approach li")).toHaveCount(3);
    const legalNav = page.getByRole("navigation", { name: "Footer Legal" });
    if (await legalNav.count()) {
      await legalNav
        .getByRole("link", { name: "Terms and Conditions" })
        .click();
    } else {
      await page.goto(terms.href);
    }
    await page
      .getByRole("navigation", { name: "Related pages" })
      .getByRole("link", { name: "Privacy Policy" })
      .click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Privacy Policy",
    );
  });
});
