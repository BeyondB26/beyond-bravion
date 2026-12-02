import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { sampleArticle } from "../fixtures/blog";
import { ArticleDetail } from "../../src/features/blog/article-detail";
import { BlogIndex } from "../../src/features/blog/blog-index";
const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
test("the published blog has an accessible empty state and responsive artwork", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/blog");
  await expect(page).toHaveTitle("Blog | BeyondBravion");
  await expect(
    page.getByRole("heading", { name: "Blog", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Explore the portfolio" }),
  ).toHaveAttribute("href", "/portfolio");
  await expect(page.locator(".hero-glass img")).toHaveCSS(
    "animation-name",
    "none",
  );
  for (const width of [320, 375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
  expect(
    (await new AxeBuilder({ page }).withTags(tags).analyze()).violations,
  ).toEqual([]);
});
test("empty search and absent, invalid and private routes", async ({
  page,
  request,
}) => {
  await page.goto("/blog/archive/results?q=ink");
  await expect(
    page.getByRole("heading", { name: "No matching articles" }),
  ).toBeVisible();
  await page.getByRole("searchbox").fill("");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page).toHaveURL(/\/blog#articles$/);
  for (const path of [
    "/blog/unpublished",
    "/blog/archive/results?page=0",
    "/blog/archive/results?page=2",
    "/preview/blog/unpublished",
  ])
    expect((await request.get(path)).status(), path).toBe(404);
});
test.describe("script-free article reading", () => {
  test.use({ javaScriptEnabled: false, reducedMotion: "reduce" });
  test("populated directory and article template work with native links", async ({
    page,
  }) => {
    await page.goto("/blog");
    const shell = await page.evaluate(() => ({
      fonts: document.documentElement.className,
      styles: [...document.querySelectorAll('link[rel="stylesheet"]')]
        .map((n) => n.outerHTML)
        .join(""),
    }));
    function fixtureDocument(body: string) {
      return `<!doctype html><html lang="en" class="${shell.fonts}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Article review fixture</title>${shell.styles}</head><body><main>${body}</main></body></html>`;
    }
    const detail = renderToStaticMarkup(
      createElement(ArticleDetail, { article: sampleArticle }),
    );
    const listing = renderToStaticMarkup(
      createElement(BlogIndex, {
        articles: [sampleArticle],
        categories: [sampleArticle.category],
        filters: { page: 1, q: "", category: "" },
        hasNext: true,
      }),
    );
    await page.route("**/review-blog-list", (route) =>
      route.fulfill({
        contentType: "text/html",
        body: fixtureDocument(listing),
      }),
    );
    await page.route("**/blog/studio-website", (route) =>
      route.fulfill({
        contentType: "text/html",
        body: fixtureDocument(detail),
      }),
    );
    await page.goto("/review-blog-list");
    await expect(page.getByRole("link", { name: "Next page" })).toHaveAttribute(
      "href",
      /page=2/,
    );
    await page.getByRole("link", { name: /Planning a studio website/ }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      sampleArticle.title,
    );
    await expect(page.getByText("1 February 2025")).toBeVisible();
    for (const width of [320, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
    }
    await expect(
      page.getByRole("img", { name: sampleArticle.cover.alt }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Discuss your brief" }),
    ).toHaveAttribute("href", "/get-a-quote");
  });
});
