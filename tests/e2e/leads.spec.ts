import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
async function challenge(page: Page) {
  await page.route("**/api/inquiries/config", (r) =>
    r.fulfill({ json: { siteKey: "fixture" } }),
  );
  await page.route(
    "https://challenges.cloudflare.com/turnstile/v0/api.js?*",
    (r) =>
      r.fulfill({
        contentType: "application/javascript",
        body: `window.turnstile={render(el,opts){const b=document.createElement('button');b.type='button';b.textContent='Verify test challenge';b.onclick=()=>opts.callback('mock-verified');el.appendChild(b);return 'fixture'},remove(){}}`,
      }),
  );
}
test("contact preserves details on uncertain delivery and retries once with the same submission ID", async ({
  page,
}) => {
  await challenge(page);
  const sent: Record<string, unknown>[] = [];
  await page.route("**/api/contact", async (r) => {
    sent.push(r.request().postDataJSON());
    await r.fulfill(
      sent.length === 1
        ? { status: 503, json: { ok: false, code: "TEMPORARY_FAILURE" } }
        : { status: 201, json: { ok: true, requestId: "review-reference" } },
    );
  });
  await page.goto("/contact");
  await page.getByRole("button", { name: "Verify test challenge" }).click();
  await page.getByRole("button", { name: "Send inquiry" }).click();
  const name = page.getByRole("textbox", { name: "Name", exact: true });
  await expect(name).toBeFocused();
  await expect(name).toHaveAccessibleDescription("Enter your name.");
  await expect(name).toHaveAttribute("aria-invalid", "true");
  await page.getByLabel("Name", { exact: true }).fill("Example Person");
  await page.getByLabel("Email", { exact: true }).fill("visitor@example.test");
  await page.getByLabel("Service (optional)").selectOption("seo");
  await page.getByLabel("Project description").fill("A sample inquiry.");
  await page.getByRole("button", { name: "Send inquiry" }).click();
  await expect(page.locator("form").getByRole("alert")).toContainText(
    "Delivery could not be confirmed",
  );
  await expect(page.getByLabel("Email", { exact: true })).toHaveValue(
    "visitor@example.test",
  );
  await page.getByRole("button", { name: "Verify test challenge" }).click();
  await page.getByRole("button", { name: "Send inquiry" }).dblclick();
  await expect(
    page.getByRole("heading", { name: "Your inquiry was accepted" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Your inquiry was accepted" }),
  ).toBeFocused();
  expect(sent).toHaveLength(2);
  expect(sent[0]?.submissionId).toBe(sent[1]?.submissionId);
  expect(sent[0]?.service).toEqual(["seo"]);
  expect(page.url()).not.toContain("visitor");
});
test("quote carries the service CTA through five steps, back navigation and review", async ({
  page,
}) => {
  await challenge(page);
  let submitted: Record<string, unknown> | undefined;
  await page.route("**/api/quote", (r) => {
    submitted = r.request().postDataJSON();
    return r.fulfill({
      status: 201,
      json: { ok: true, requestId: "review-reference" },
    });
  });
  await page.goto("/get-a-quote?service=branding");
  await expect(page.getByLabel("Branding", { exact: true })).toBeChecked();
  await page.getByLabel("SEO", { exact: true }).check();
  const next = page.getByRole("button", { name: "Continue" });
  await next.click();
  await page
    .getByLabel("Project description")
    .fill("A new identity for a studio.");
  await next.click();
  await page.getByLabel("Budget", { exact: true }).selectOption("not-decided");
  await page.getByLabel("Timeline", { exact: true }).selectOption("flexible");
  await next.click();
  await page.getByLabel("Name", { exact: true }).fill("Example Person");
  await page.getByLabel("Email", { exact: true }).fill("visitor@example.test");
  await page.getByRole("button", { name: "Back" }).click();
  await expect(page.getByLabel("Timeline", { exact: true })).toHaveValue(
    "flexible",
  );
  await next.click();
  await expect(page.getByLabel("Name", { exact: true })).toHaveValue(
    "Example Person",
  );
  await next.click();
  await expect(page.locator("dl")).toContainText("Branding, SEO");
  await expect(page.locator("dl")).toContainText("visitor@example.test");
  await page.getByRole("button", { name: "Verify test challenge" }).click();
  await page.getByRole("button", { name: "Send quote request" }).click();
  await expect(
    page.getByRole("heading", { name: "Your quote request was accepted" }),
  ).toBeVisible();
  expect(submitted).toMatchObject({
    service: ["branding", "seo"],
    budget: "not-decided",
    timeline: "flexible",
  });
  expect(page.url()).not.toContain("visitor");
});
for (const [path, title] of [
  ["/contact", "Contact"],
  ["/get-a-quote?service=invalid", "Get a Quote"],
] as const) {
  test(
    title +
      " reflows, respects reduced motion and has an accessible initial state",
    async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(path);
      await expect(
        page.getByRole("heading", { name: title, exact: true, level: 1 }),
      ).toBeVisible();
      for (const width of [320, 375, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 850 });
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);
      }
      await page.setViewportSize({ width: 375, height: 850 });
      await expect(page.locator(".hero-glass img")).toHaveCSS(
        "animation-name",
        "none",
      );
      if (title === "Contact") {
        await expect(
          page.getByText("Online sending is currently unavailable."),
        ).toBeVisible();
        await expect(
          page.getByRole("button", { name: "Send inquiry" }),
        ).toBeDisabled();
      } else
        await expect(page.locator("input[type=checkbox]:checked")).toHaveCount(
          0,
        );
      expect(
        (
          await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
            .analyze()
        ).violations,
      ).toEqual([]);
    },
  );
}
test("disconnected APIs are POST only and fail closed", async ({ request }) => {
  for (const path of ["/api/contact", "/api/quote"]) {
    expect((await request.get(path)).status()).toBe(405);
    const res = await request.post(path, { data: {} });
    expect(res.status()).toBe(503);
    expect(await res.json()).toEqual({ ok: false, code: "TEMPORARY_FAILURE" });
  }
});
