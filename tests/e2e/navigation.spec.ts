import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import {
  primaryLinks,
  legalLinks,
  quoteLink,
  services,
} from "../../src/config/navigation";

test("desktop service disclosure, current links and keyboard dismissal", async ({
  page,
  browserName,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const skip = page.getByRole("link", { name: "Skip to content" });
  // WebKit's native tab policy can skip anchors depending on the host preference.
  if (browserName === "webkit") await skip.focus();
  else await page.keyboard.press("Tab");
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  const nav = page.getByRole("navigation", { name: "Primary", exact: true });
  const trigger = nav.locator("summary", { hasText: "Services" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const overview = nav.getByRole("link", { name: "All services" });
  if (browserName === "webkit") await overview.focus();
  else await page.keyboard.press("Tab");
  await expect(overview).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(nav.getByRole("link", { name: "All services" })).toBeHidden();
  await trigger.click();
  await nav.getByRole("link", { name: "Branding", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Branding");
  await trigger.click();
  await expect(
    nav.getByRole("link", { name: "Branding", exact: true }),
  ).toHaveAttribute("aria-current", "page");
  await page.getByRole("heading", { level: 1 }).click();
  await expect(
    nav.getByRole("link", { name: "Branding", exact: true }),
  ).toBeHidden();
});

test("mobile menu, nested Escape, persistent quote link and resizing", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/");
  const header = page.getByRole("banner");
  const menu = header.locator('summary[aria-label="Navigation menu"]');
  const servicesMenu = header
    .getByRole("navigation", { name: "Primary", exact: true })
    .locator("summary", { hasText: "Services" });
  await menu.focus();
  await page.keyboard.press("Enter");
  await servicesMenu.click();
  await expect(
    header.getByRole("link", { name: "Website Maintenance" }),
  ).toBeVisible();
  const axe = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(axe.violations).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(servicesMenu).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await expect(servicesMenu).toBeHidden();
  await menu.click();
  await header.getByRole("link", { name: "About", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "About BeyondBravion",
  );
  await expect(servicesMenu).toBeHidden();
  await menu.click();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(header.locator(".mobile-disclosure")).toHaveJSProperty(
    "open",
    false,
  );
  await page.setViewportSize({ width: 320, height: 740 });
  await expect(
    header.getByRole("link", { name: "About", exact: true }),
  ).toBeHidden();
  await header.getByRole("link", { name: "Get a Quote" }).click();
  await expect(page).toHaveURL(/\/get-a-quote$/);
});

test("every published navigation destination resolves and missing routes return a branded HTTP 404", async ({
  page,
  request,
}) => {
  await page.goto("/");
  const hrefs = await page
    .locator("header a, footer a")
    .evaluateAll((links) => [
      ...new Set(links.map((link) => link.getAttribute("href"))),
    ]);
  const destinations = [
    ...primaryLinks.filter((link) => link.href !== "/blog"),
    ...services,
    quoteLink,
  ];
  expect(hrefs.sort()).toEqual(
    ["#main-content", ...destinations.map((link) => link.href)].sort(),
  );
  await expect(page.getByRole("link", { name: "Back to top" })).toHaveAttribute(
    "href",
    "#main-content",
  );
  for (const { href, label } of [
    ...primaryLinks,
    ...services,
    quoteLink,
    ...legalLinks,
  ]) {
    const res = await request.get(href);
    expect(res.status(), href).toBe(200);
    expect(await res.text()).toContain(label);
  }
  expect(
    await page
      .getByRole("navigation", { name: "Footer Services" })
      .getByRole("link")
      .count(),
  ).toBe(services.length);
  for (const href of [
    "/missing",
    "/services/unknown",
    "/blog/unpublished",
    "/portfolio/unpublished",
  ]) {
    const res = await page.goto(href);
    expect(res?.status(), href).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Page not found",
    );
    await expect(page.getByRole("main")).toHaveCount(1);
    await expect(page.getByRole("banner")).toHaveCount(1);
    await expect(page.getByRole("contentinfo")).toHaveCount(1);
  }
  await page
    .getByRole("main")
    .getByRole("link", { name: "Contact us" })
    .click();
  await expect(page).toHaveURL(/\/contact$/);
});
