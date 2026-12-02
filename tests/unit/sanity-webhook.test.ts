import { createHmac, randomBytes } from "node:crypto";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { POST } from "../../src/app/api/revalidate/route";

const invalidate = vi.hoisted(() => ({ path: vi.fn(), tag: vi.fn() }));
vi.mock("next/cache", () => ({
  revalidatePath: invalidate.path,
  revalidateTag: invalidate.tag,
}));
const secret = randomBytes(32).toString("hex");
function request(id: string, type: string, signWith = secret) {
  const body = JSON.stringify({ _id: id, _type: type });
  const time = Date.now();
  const signature = createHmac("sha256", signWith)
    .update(time + "." + body)
    .digest("base64url");
  return new NextRequest("https://example.test/api/revalidate", {
    method: "POST",
    headers: { "sanity-webhook-signature": `t=${time},v1=${signature}` },
    body,
  });
}
beforeEach(() => {
  vi.stubEnv("SANITY_REVALIDATE_SECRET", secret);
  vi.stubEnv("NEXT_PUBLIC_SANITY_PROJECT_ID", "offlinefixture");
  vi.stubEnv("NEXT_PUBLIC_SANITY_DATASET", "staging");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});
it("rejects an invalid signature before cache invalidation", async () => {
  expect(
    (await POST(request("service-seo", "service", "different"))).status,
  ).toBe(401);
  expect(invalidate.tag).not.toHaveBeenCalled();
});
it("refreshes the collection, old and new detail paths, home and sitemap for a published change", async () => {
  expect((await POST(request("service-seo", "service"))).status).toBe(204);
  expect(invalidate.tag).toHaveBeenCalledWith("sanity:published", {
    expire: 0,
  });
  for (const path of ["/", "/services", "/sitemap.xml"])
    expect(invalidate.path).toHaveBeenCalledWith(path);
  expect(invalidate.path).toHaveBeenCalledWith("/services/[slug]", "page");
});
it.each([
  ["drafts.service-seo", "service"],
  ["versions.release.service-seo", "service"],
  ["privacy", "legalPage"],
])("ignores a valid event for %s", async (id, type) => {
  expect((await POST(request(id, type))).status).toBe(204);
  expect(invalidate.tag).not.toHaveBeenCalled();
});

it.each(["project", "category"])(
  "refreshes portfolio filters and details when a %s changes",
  async (type) => {
    expect((await POST(request("example", type))).status).toBe(204);
    expect(invalidate.path).toHaveBeenCalledWith("/portfolio");
    expect(invalidate.path).toHaveBeenCalledWith(
      "/portfolio/category/[category]",
      "page",
    );
    expect(invalidate.path).toHaveBeenCalledWith("/portfolio/[slug]", "page");
  },
);

it.each(["post", "author", "category"])(
  "refreshes the article directory, search and article pages on %s changes",
  async (type) => {
    expect((await POST(request("example", type))).status).toBe(204);
    expect(invalidate.path).toHaveBeenCalledWith("/blog");
    expect(invalidate.path).toHaveBeenCalledWith("/blog/[slug]", "page");
    expect(invalidate.path).toHaveBeenCalledWith("/blog/archive/results");
  },
);
