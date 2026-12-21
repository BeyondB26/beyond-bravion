import { expect, test, type Page } from "@playwright/test";
import { services } from "../../src/config/navigation";
const site = "https://beyondbravion.com";
test("crawl every disconnected launch URL and verify the canonical graph and exclusions", async ({
  page,
  request,
}) => {
  const robots = await request.get("/robots.txt");
  expect(await robots.text()).toContain("Sitemap: " + site + "/sitemap.xml");
  const sitemap = await request.get("/sitemap.xml");
  const urls = await page.evaluate(
    (xml) =>
      [
        ...new DOMParser()
          .parseFromString(xml, "application/xml")
          .querySelectorAll("loc"),
      ].map((el) => el.textContent),
    await sitemap.text(),
  );
  expect(urls).toHaveLength(13);
  expect(urls).not.toContain(site + "/blog");
  expect(new Set(urls).size).toBe(urls.length);
  const titles = new Set<string>(),
    descriptions = new Set<string>(),
    links = new Set<string>();
  for (const url of urls) {
    expect(url).toMatch(/^https:\/\/beyondbravion\.com\//);
    const path = new URL(url!).pathname;
    expect((await page.goto(path))?.status()).toBe(200);
    await expect(page.locator("link[rel=canonical]")).toHaveJSProperty(
      "href",
      url!,
    );
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      /^index,/,
    );
    expect(
      new URL(
        (await page
          .locator('meta[property="og:url"]')
          .getAttribute("content"))!,
      ).href,
    ).toBe(url);
    await expect(
      page.locator('meta[name="google-site-verification"]'),
    ).toHaveAttribute("content", "offline-verification-fixture");
    const title = await page.title();
    titles.add(title);
    const description = await page
      .locator('meta[name="description"]')
      .getAttribute("content");
    expect(description).toBeTruthy();
    descriptions.add(description!);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      "content",
      "summary_large_image",
    );
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      title,
    );
    const graph = JSON.parse(
      (await page.locator("script[data-public-page]").textContent())!,
    )["@graph"];
    if (path === "/")
      expect(graph.map((n: Record<string, unknown>) => n["@type"])).toEqual([
        "Organization",
        "WebSite",
      ]);
    else expect(graph[0].itemListElement.at(-1).item).toBe(url);
    if (services.some((x) => x.href === path))
      expect(graph[1]["@type"]).toBe("Service");
    for (const href of await page
      .locator("main a,header a,footer a")
      .evaluateAll((ns) => ns.map((n) => (n as HTMLAnchorElement).href)))
      links.add(new URL(href).pathname);
  }
  expect(titles.size).toBe(urls.length);
  expect(descriptions.size).toBe(urls.length);
  for (const url of urls)
    expect(links.has(new URL(url!).pathname), url!).toBeTruthy();
  for (const path of [
    "/privacy-policy",
    "/terms-and-conditions",
    "/design-system",
    "/blog/archive/results?q=brand",
  ]) {
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute(
      "content",
      /noindex/,
    );
  }
  expect((await request.get("/services/not-a-service")).status()).toBe(404);
  const redirect = await request.get("/services/seo?source=test", {
    headers: { Host: "www.beyondbravion.com" },
    maxRedirects: 0,
  });
  expect(redirect.status()).toBe(308);
  expect(redirect.headers().location).toBe(site + "/services/seo?source=test");
});
async function commands(page: Page) {
  return page
    .frameLocator('iframe[title="Site analytics"]')
    .locator("html")
    .evaluate(() =>
      (
        (window as Window & { dataLayer?: ArrayLike<unknown>[] }).dataLayer ??
        []
      ).map((a) => Array.from(a)),
    );
}
test("opt-in, contact acceptance, withdrawal and persistence exclude personal data", async ({
  page,
}) => {
  let loads = 0;
  await page.route("https://www.googletagmanager.com/**", (r) => {
    loads++;
    return r.fulfill({
      contentType: "application/javascript",
      body: "/* local tag recorder */",
    });
  });
  await page.route("**/api/inquiries/config", (r) =>
    r.fulfill({ json: { siteKey: "fixture" } }),
  );
  await page.route("https://challenges.cloudflare.com/**", (r) =>
    r.fulfill({
      contentType: "application/javascript",
      body: "window.turnstile={render(el,opts){opts.callback('verified');return '1'},remove(){}}",
    }),
  );
  let requests = 0;
  await page.route("**/api/contact", (r) => {
    requests++;
    return r.fulfill(
      requests === 1
        ? { status: 503, json: { ok: false } }
        : { status: 201, json: { ok: true, requestId: "private-reference" } },
    );
  });
  await page.goto("/contact?source=person@example.test#sensitive");
  await page.getByRole("button", { name: "Decline analytics" }).click();
  expect(loads).toBe(0);
  await page.reload();
  await page.getByRole("button", { name: "Analytics preferences" }).click();
  await page.getByRole("button", { name: "Allow analytics" }).click();
  await expect.poll(() => loads).toBe(1);
  await page.getByLabel("Name", { exact: true }).fill("Sample Person");
  await page.getByLabel("Email", { exact: true }).fill("person@example.test");
  await page.getByLabel("Project description").fill("Private inquiry");
  await page.getByRole("button", { name: "Send inquiry" }).click();
  await expect(page.locator("form [role=alert]")).toContainText(
    "Delivery could not be confirmed",
  );
  expect(JSON.stringify(await commands(page))).not.toContain("generate_lead");
  await page.getByRole("button", { name: "Send inquiry" }).dblclick();
  await expect(
    page.getByRole("heading", { name: "Your inquiry was accepted" }),
  ).toBeVisible();
  const log = await commands(page);
  const events = log.filter((c) => c[0] === "event").map((c) => c[1]);
  expect(events).toEqual(["page_view", "generate_lead"]);
  for (const text of [
    "person@example",
    "Sample Person",
    "Private inquiry",
    "private-reference",
    "sensitive",
    "?source",
  ])
    expect(JSON.stringify(log)).not.toContain(text);
  await page.evaluate(() => {
    document.cookie = "bb_ga=fixture; Path=/";
  });
  await page.getByRole("button", { name: "Analytics preferences" }).click();
  await page.getByRole("button", { name: "Decline analytics" }).click();
  await expect(page.locator('iframe[title="Site analytics"]')).toHaveCount(0);
  await page.goto("/services/branding");
  await expect(
    page.getByRole("button", { name: "Analytics preferences" }),
  ).toBeVisible();
  expect(
    (await page.context().cookies()).some((cookie) => cookie.name === "bb_ga"),
  ).toBe(false);
  expect(loads).toBe(1);
});
test("quote engagement and acceptance fire once despite back navigation", async ({
  page,
}) => {
  await page.route("https://www.googletagmanager.com/**", (r) =>
    r.fulfill({ contentType: "application/javascript", body: "/* fixture */" }),
  );
  await page.route("**/api/inquiries/config", (r) =>
    r.fulfill({ json: { siteKey: "fixture" } }),
  );
  await page.route("https://challenges.cloudflare.com/**", (r) =>
    r.fulfill({
      contentType: "application/javascript",
      body: "window.turnstile={render(el,opts){opts.callback('verified');return '1'},remove(){}}",
    }),
  );
  await page.route("**/api/quote", (r) =>
    r.fulfill({ status: 201, json: { ok: true, requestId: "private-quote" } }),
  );
  await page.goto("/get-a-quote?service=branding");
  await page.getByRole("button", { name: "Allow analytics" }).click();
  const next = page.getByRole("button", { name: "Continue" });
  await next.click();
  await page.getByRole("button", { name: "Back" }).click();
  await next.click();
  await page.getByLabel("Project description").fill("Example private brief");
  await next.click();
  await page.getByLabel("Budget", { exact: true }).selectOption("not-decided");
  await page.getByLabel("Timeline", { exact: true }).selectOption("flexible");
  await next.click();
  await page.getByLabel("Name", { exact: true }).fill("Example Person");
  await page.getByLabel("Email", { exact: true }).fill("sample@example.test");
  await next.click();
  await page.getByRole("button", { name: "Send quote request" }).click();
  await expect(
    page.getByRole("heading", { name: "Your quote request was accepted" }),
  ).toBeVisible();
  const log = await commands(page);
  expect(log.filter((c) => c[0] === "event").map((c) => c[1])).toEqual([
    "page_view",
    "quote_start",
    "generate_lead",
    "quote_submit",
  ]);
  expect(JSON.stringify(log)).not.toMatch(
    /private-quote|private brief|sample@example/,
  );
});

test("service and portfolio views, contact clicks and cross-tab withdrawal", async ({
  context,
  page,
}) => {
  await context.route("https://www.googletagmanager.com/**", (r) =>
    r.fulfill({ contentType: "application/javascript", body: "/* fixture */" }),
  );
  await page.goto("/services/branding");
  await page.getByRole("button", { name: "Allow analytics" }).click();
  await expect
    .poll(async () =>
      (await commands(page)).filter((c) => c[0] === "event").map((c) => c[1]),
    )
    .toEqual(["page_view", "service_view"]);
  const contact = page.locator('footer a[href="/contact"]').first();
  await contact.evaluate((a) =>
    a.addEventListener("click", (e) => e.preventDefault(), { once: true }),
  );
  await contact.click();
  expect((await commands(page)).at(-1)?.[1]).toBe("contact_click");
  const other = await context.newPage();
  await other.goto("/portfolio");
  await expect
    .poll(async () =>
      (await commands(other)).filter((c) => c[0] === "event").map((c) => c[1]),
    )
    .toEqual(["page_view", "portfolio_view"]);
  await other.getByRole("button", { name: "Analytics preferences" }).click();
  await other.getByRole("button", { name: "Decline analytics" }).click();
  await expect(page.locator("iframe[title='Site analytics']")).toHaveCount(0);
});
