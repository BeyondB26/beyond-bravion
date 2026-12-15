import { test, expect } from "@playwright/test";

test("the disconnected editorial routes keep drafts private", async ({
  page,
  request,
}) => {
  const studio = await page.goto("/studio");
  expect(studio?.headers()["x-robots-tag"]).toContain("noindex");
  await expect(
    page.getByRole("heading", { name: "Content Studio" }),
  ).toBeVisible();
  for (const href of ["/preview", "/preview/services/seo"]) {
    const response = await request.get(href);
    expect(response.status()).toBe(404);
    expect(response.headers()["cache-control"]).toContain("no-store");
  }
  expect((await request.get("/api/draft/enable")).status()).toBe(503);
  expect(
    (
      await request.post("/api/revalidate", { data: { _type: "service" } })
    ).status(),
  ).toBe(503);
  expect((await request.post("/api/draft/disable")).status()).toBe(403);
});
