import { expect, test } from "@playwright/test";
import { primaryLinks, quoteLink, services } from "../../src/config/navigation";
import { privacy, terms } from "../../src/features/legal/documents";

test.use({ javaScriptEnabled: false });
const production = "https://beyondbravion.com";
const routes = [
  ...primaryLinks.filter((link) => link.href !== "/blog"),
  ...services,
  quoteLink,
];

test("launch routes render on the expected host with canonical links and crawlable content", async ({
  page,
  request,
  baseURL,
}) => {
  const robots = await request.get("/robots.txt", { maxRedirects: 0 });
  expect(robots.status()).toBe(200);
  const rules = await robots.text();
  expect(rules).toContain("Sitemap: " + production + "/sitemap.xml");
  expect(rules).not.toMatch(/^Disallow:\s*\/\s*$/im);
  const sitemap = await request.get("/sitemap.xml", { maxRedirects: 0 });
  expect(sitemap.status()).toBe(200);
  const urls = await page.evaluate(
    (xml) =>
      Array.from(
        new DOMParser()
          .parseFromString(xml, "application/xml")
          .querySelectorAll("loc"),
        (node) => node.textContent,
      ),
    await sitemap.text(),
  );
  for (const { href } of routes) {
    const canonical = production + href;
    expect(urls, href).toContain(canonical);
    const response = await page.goto(href, { waitUntil: "domcontentloaded" });
    expect(response?.status(), href).toBe(200);
    expect(response?.headers()["x-robots-tag"] ?? "", href).not.toMatch(
      /noindex/i,
    );
    expect(page.url()).toBe(baseURL + href);
    await expect(page.locator("main h1")).toBeVisible();
    const published = await page
      .locator('link[rel="canonical"]')
      .getAttribute("href");
    expect(new URL(published ?? "").href, href).toBe(canonical);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      /^index,/,
    );
    if (href === "/contact" || href === quoteLink.href) {
      const form = page.locator("main form.lead-panel");
      await expect(form).toHaveAttribute("method", /post/i);
      await expect(form).toHaveAttribute(
        "action",
        href === "/contact" ? "/api/contact" : "/api/quote",
      );
    }
  }
});

test("production redirects www with path and query intact and returns a real 404", async ({
  request,
  baseURL,
}) => {
  const path = "/services/seo?source=release";
  const live = baseURL === production;
  const redirect = await request.get(
    live ? "https://www.beyondbravion.com" + path : path,
    {
      headers: live ? {} : { Host: "www.beyondbravion.com" },
      maxRedirects: 0,
    },
  );
  expect([301, 308]).toContain(redirect.status());
  expect(redirect.headers().location).toBe(production + path);
  expect(
    (
      await request.get("/services/missing-release-page", { maxRedirects: 0 })
    ).status(),
  ).toBe(404);
});

test("production serves approved legal editions and configured inquiry delivery", async ({
  page,
  request,
  baseURL,
}) => {
  const live = baseURL === production;
  for (const document of [privacy, terms]) {
    const { href, approvedEdition } = document;
    const response = await page.goto(href);
    expect(response?.status(), href).toBe(200);
    await expect(page).toHaveURL(href);
    if (live)
      expect(
        approvedEdition,
        href + " requires an approved edition",
      ).not.toBeNull();
    if (approvedEdition) {
      await expect(page.locator(".legal-date time")).toHaveAttribute(
        "datetime",
        approvedEdition.effectiveDate,
      );
      await expect(page.locator(".legal-text section").first()).toContainText(
        approvedEdition.sections[0].heading,
      );
    } else {
      await expect(page.locator("main time")).toHaveCount(0);
    }
  }
  const response = await request.get("/api/inquiries/config", {
    maxRedirects: 0,
  });
  expect(response.status()).toBe(200);
  expect(response.headers()["cache-control"]).toContain("no-store");
  const config = await response.json();
  expect(Object.keys(config)).toEqual(["siteKey"]);
  if (live) expect(config.siteKey).toMatch(/\S/);
  else expect(config.siteKey).toBeNull();
});
