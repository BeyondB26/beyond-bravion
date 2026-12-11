import { test, expect } from "@playwright/test";

test("preview points social cards at the approved host and prevents indexing and analytics", async ({
  page,
  request,
}) => {
  const robots = await request.get("/robots.txt");
  expect(await robots.text()).toContain("Disallow: /");
  const map = await request.get("/sitemap.xml");
  expect(map.ok()).toBeTruthy();
  expect(await map.text()).not.toContain("<loc>");
  const contacts: string[] = [];
  page.on("request", (r) => {
    if (/google(tagmanager|-analytics)/.test(r.url())) contacts.push(r.url());
  });
  await page.goto("/services/seo");
  await expect(page.locator("link[rel=canonical]")).toHaveAttribute(
    "href",
    "https://beyondbravion.com/services/seo",
  );
  await expect(page.locator("meta[name=robots]")).toHaveAttribute(
    "content",
    /noindex/,
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    "https://beyondbravion.com/share/services/seo",
  );
  const image = await request.get("/share/services/seo");
  expect(image.headers()["content-type"]).toContain("image/png");
  const bytes = await image.body();
  expect(bytes.readUInt32BE(16)).toBe(1200);
  expect(bytes.readUInt32BE(20)).toBe(630);
  expect((await request.get("/share/unknown")).status()).toBe(404);
  expect(contacts).toEqual([]);
  await expect(page.locator('iframe[title="Site analytics"]')).toHaveCount(0);
});
