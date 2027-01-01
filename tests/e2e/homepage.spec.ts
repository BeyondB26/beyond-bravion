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
  await expect(page.locator(".hero-glass img").first()).toHaveCSS(
    "animation-name",
    "none",
  );
  await expect(page.locator(".hero-title span").first()).toHaveCSS(
    "animation-name",
    "none",
  );
});

test("service artwork loads and decorative motion stops on request", async ({
  page,
}) => {
  await page.goto("/");
  const icons = page.locator(".service-icon img");
  await expect(icons).toHaveCount(services.length);
  for (const icon of await icons.all()) {
    await icon.scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        icon.evaluate((image: HTMLImageElement) => image.naturalWidth),
      )
      .toBeGreaterThan(0);
  }
  const layers = page.locator(".process-stack span");
  await expect(layers).toHaveCount(3);
  await layers.first().scrollIntoViewIfNeeded();
  if (await page.evaluate(() => CSS.supports("animation-timeline: view()"))) {
    await expect(layers.first()).toHaveCSS("animation-name", "stack-flight");
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const selector of [
    ".process-stack span",
    ".question-mark",
    ".studio-ring",
    ".work-cover",
  ]) {
    await expect(page.locator(selector).first()).toHaveCSS(
      "animation-name",
      "none",
    );
  }
  await page.getByRole("link", { name: "Back to top" }).click();
  await expect(page.locator("#main-content")).toBeFocused();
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

test("the camera moves with native scroll and both views can be selected by keyboard", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 850 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const control = page.locator(".scene-switch");
  await expect(control).toBeVisible();
  const stage = page.locator(".scene-stage");
  const travel = () =>
    stage.evaluate((el) =>
      Number(getComputedStyle(el).getPropertyValue("--travel")),
    );
  await page.evaluate(() => window.scrollTo({ top: 210, behavior: "instant" }));
  await expect.poll(travel).toBeGreaterThan(0.2);
  expect(await travel()).toBeLessThan(0.5);
  await control.focus();
  await page.keyboard.press("Enter");
  await expect(control).toHaveAttribute("aria-pressed", "true", {
    timeout: 10000,
  });
  await expect.poll(travel, { timeout: 10000 }).toBeGreaterThan(0.95);
  await expect(page.locator(".scene-service:visible")).toHaveCount(5);
  await page.keyboard.press("Space");
  await expect.poll(travel, { timeout: 10000 }).toBeLessThan(0.05);
  await expect(control).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator(".scene-services")).toBeHidden();
});

test("mobile visitors can inspect both stills without animated scrolling", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const control = page.locator(".scene-switch");
  await control.scrollIntoViewIfNeeded();
  const y = await page.evaluate(() => window.scrollY);
  await control.click();
  await expect(control).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".scene-model img").last()).toHaveCSS(
    "opacity",
    "1",
  );
  await expect(page.locator(".scene-model canvas")).not.toHaveAttribute(
    "data-ready",
    "",
  );
  expect(await page.evaluate(() => window.scrollY)).toBe(y);
  await control.click();
  await expect(page.locator(".scene-model img").first()).toHaveCSS(
    "opacity",
    "1",
  );
});

test("the exploded layers expose all five service links at every design width", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const control = page.locator(".scene-switch");
  const menu = page.locator(".scene-services");
  for (const [width, height] of [
    [320, 700],
    [390, 844],
    [768, 880],
    [800, 640],
    [1280, 850],
    [1440, 900],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    await expect(menu).toBeHidden();
    await control.click();
    await expect(menu).toBeVisible();
    await expect(menu.getByRole("link")).toHaveCount(5);
    await expect(menu.locator("line")).toHaveCount(5);
    for (const { label, href } of services)
      await expect(
        menu.getByRole("link", { name: label, exact: true }),
      ).toHaveAttribute("href", href);
    const fits = await menu.locator("a").evaluateAll((links) => {
      let bottom = -Infinity;
      return links.map((link) => {
        const rect = link.getBoundingClientRect();
        const valid =
          rect.left >= 0 &&
          rect.right <= innerWidth &&
          rect.top >= bottom &&
          link.scrollWidth <= link.clientWidth + 1;
        bottom = rect.bottom;
        return valid;
      });
    });
    expect(fits, "Layer labels at " + width).toEqual([
      true,
      true,
      true,
      true,
      true,
    ]);
  }
  await menu.getByRole("link", { name: "Website Maintenance" }).click();
  await expect(page).toHaveURL(/\/services\/website-maintenance$/);
});
