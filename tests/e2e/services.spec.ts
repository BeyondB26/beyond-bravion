import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { services } from "../../src/config/navigation";

test("directory leads to five complete services with contextual quote links", async ({
  page,
}) => {
  await page.goto("/services");
  const directory = page.locator("#service-directory");
  await expect(directory.getByRole("link")).toHaveCount(5);
  const descriptions = new Set();
  for (const { href, label } of services) {
    await directory
      .getByRole("link", { name: new RegExp("^" + label) })
      .click();
    await expect(page).toHaveURL(new RegExp(href + "$"));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(label);
    await expect(page).toHaveTitle(`${label} Services | BeyondBravion`);
    await expect(page.locator('meta[name="description"]')).toHaveCount(1);
    await expect(page.locator("head title")).toHaveCount(1);
    descriptions.add(
      await page.locator('meta[name="description"]').getAttribute("content"),
    );
    await expect(page.locator("#deliverables dt")).toHaveCount(3);
    await expect(page.locator(".home-process li")).toHaveCount(3);
    await expect(page.locator(".home-faq details")).toHaveCount(3);
    const quote = page.locator(".home-contact .home-button");
    const target = "/get-a-quote?service=" + href.split("/").pop();
    await expect(page.locator(".hero-copy .home-button")).toHaveAttribute(
      "href",
      target,
    );
    await quote.click();
    await expect(page).toHaveURL(target);
    await page.goto("/services");
  }
  expect(descriptions.size).toBe(5);
});

test("hero artwork follows the pointer and stops when reduced motion is enabled", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/services/branding");
  const art = page.locator(".hero-art");
  await expect(page.locator(".hero-title span")).toHaveCSS(
    "animation-name",
    "home-rise",
  );
  const scope = page.locator("#deliverables [data-arrival]").first();
  await scope.scrollIntoViewIfNeeded();
  await expect(scope).toHaveClass(/home-in-view/);
  await art.scrollIntoViewIfNeeded();
  await art.hover({ position: { x: 20, y: 20 } });
  await expect
    .poll(() =>
      art.evaluate((el) =>
        (el as HTMLElement).style.getPropertyValue("--art-x"),
      ),
    )
    .toMatch(/px$/);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect
    .poll(() =>
      art.evaluate((el) =>
        (el as HTMLElement).style.getPropertyValue("--art-x"),
      ),
    )
    .toBe("");
  await expect(page.locator(".hero-glass img")).toHaveCSS(
    "animation-name",
    "none",
  );
});

test.describe("service pages on a narrow screen", () => {
  test.use({ viewport: { width: 320, height: 800 }, reducedMotion: "reduce" });
  for (const href of [
    "/services",
    ...services.map((service) => service.href),
  ]) {
    test(`reflow, artwork and accessibility at ${href}`, async ({ page }) => {
      const response = await page.goto(href);
      expect(response?.status()).toBe(200);
      await page.evaluate(() => document.fonts.ready);
      await page
        .locator(".hero-art img")
        .evaluate((img) => (img as HTMLImageElement).decode());
      if (href !== "/services") {
        const imageURL = new URL(
          await page
            .locator(".hero-art img")
            .evaluate((el: HTMLImageElement) => el.currentSrc),
        );
        expect(imageURL.searchParams.get("url")).toBe(href + ".webp");
        expect(imageURL.searchParams.get("q")).toBe("90");
      }
      for (const width of [1440, 1024, 768, 375, 320]) {
        await page.setViewportSize({ width, height: 800 });
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);
      }
      expect(
        (
          await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
            .analyze()
        ).violations,
      ).toEqual([]);
    });
  }
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("browse the directory, open a service FAQ and follow its quote link", async ({
    page,
  }) => {
    await page.goto("/services");
    await page
      .locator("#service-directory")
      .getByRole("link", { name: /Branding/ })
      .click();
    const faq = page.locator(".home-faq details").first();
    await faq.locator("summary").focus();
    await page.keyboard.press("Enter");
    await expect(faq.locator("p")).toBeVisible();
    await page.locator(".home-contact .home-button").click();
    await expect(page).toHaveURL(/\/get-a-quote\?service=branding$/);
  });
});
