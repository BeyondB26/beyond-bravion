import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ProjectDetail } from "../../src/features/portfolio/project-detail";
import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { clientSites } from "../../src/features/portfolio/client-sites";

test("portfolio links the confirmed websites and reflows at all design widths", async ({
  page,
}) => {
  await page.goto("/portfolio");
  await expect(page).toHaveTitle("Portfolio | BeyondBravion");
  const projects = page.getByRole("region", { name: "Selected projects" });
  for (const site of clientSites)
    await expect(
      projects.getByRole("link", { name: new RegExp(site.title) }),
    ).toHaveAttribute("href", site.href);
  await expect(projects.getByText(/Client project/)).toHaveCount(4);
  for (const width of [320, 375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 820 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
});
test("category navigation, motion preference and accessibility", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/portfolio");
  await page.setViewportSize({ width: 375, height: 800 });
  const nav = page.getByRole("navigation", { name: "Project categories" });
  await nav.getByRole("link", { name: "Business websites" }).click();
  await expect(
    nav.getByRole("link", { name: "Business websites" }),
  ).toHaveAttribute("aria-current", "page");
  await expect(page.locator(".work-card")).toHaveCount(2);
  await expect(page.locator(".hero-glass img")).toHaveCSS(
    "animation-name",
    "none",
  );
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze()
    ).violations,
  ).toEqual([]);
  expect((await page.goto("/portfolio/category/missing"))?.status()).toBe(404);
  expect((await page.goto("/preview/portfolio/unpublished"))?.status()).toBe(
    404,
  );
});
test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("featured work and filters are navigable", async ({ page }) => {
    await page.goto("/");
    await page
      .getByRole("region", { name: "Selected work" })
      .getByRole("link", { name: "View portfolio" })
      .click();
    const nav = page.getByRole("navigation", { name: "Project categories" });
    await nav.getByRole("link", { name: "Business websites" }).click();
    await expect(
      page.getByRole("heading", { name: "Business websites", exact: true }),
    ).toBeVisible();
    await Promise.all([
      page.waitForURL("**/portfolio#projects", { waitUntil: "load" }),
      nav.getByRole("link", { name: "All projects" }).click(),
    ]);
    await expect(
      page.getByRole("heading", { name: "Selected projects" }),
    ).toBeVisible();
  });
});

test("the case-study template reflows and passes accessibility checks with a private fixture", async ({
  page,
}) => {
  // Exercise the real template and portfolio stylesheet without publishing a fixture route.
  const html = renderToStaticMarkup(
    createElement(ProjectDetail, {
      project: {
        slug: "example",
        title: "Example case study",
        kind: "concept",
        category: { title: "Design", slug: "design" },
        brief: "Example brief for the layout check.",
        solution: "Example delivery description.",
        services: [{ title: "Branding", slug: "branding" }],
        cover: {
          src: "/portfolio/presentation.webp",
          alt: "Purple boards with gold accents",
          width: 1280,
          height: 853,
        },
        additionalImages: [],
        verifiedOutcome: "An approved outcome would appear here.",
      },
    }),
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/portfolio");
  const shell = await page.evaluate(() => ({
    fonts: document.documentElement.className,
    styles: [...document.querySelectorAll('link[rel="stylesheet"]')]
      .map((link) => link.outerHTML)
      .join(""),
  }));
  await page.route("**/case-study-test-fixture", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><html lang="en" class="${shell.fonts}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Case study layout fixture</title>${shell.styles}</head><body><main>${html}</main></body></html>`,
    }),
  );
  await page.goto("/case-study-test-fixture");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Example case study",
  );
  for (const width of [320, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    expect(
      (
        await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
          .analyze()
      ).violations,
    ).toEqual([]);
  }
  await page
    .locator("article")
    .getByRole("link", { name: "Branding", exact: true })
    .click();
  await expect(page).toHaveURL(/\/services\/branding$/);
});
