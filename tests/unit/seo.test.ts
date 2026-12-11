import { beforeEach, expect, it, vi } from "vitest";
import {
  absolute,
  canonicalUrl,
  graphFor,
  indexable,
  jsonLd,
  metadataFor,
  type PageInfo,
} from "../../src/lib/seo/site";
import { reportingPath } from "../../src/lib/analytics/measure";
const page: PageInfo = {
  path: "/blog/brief",
  label: "A website brief",
  title: "Brief | BeyondBravion",
  description: "A planning guide.",
  article: {
    publishedAt: "2026-11-16T12:00:00Z",
    author: "An editor",
    cover: "https://cdn.sanity.io/images/example/production/cover.jpg",
  },
};
it("renders schema from the public byline, date, cover and breadcrumb hierarchy", () => {
  const graph = graphFor(page)["@graph"];
  expect(graph[0]).toMatchObject({
    "@type": "BreadcrumbList",
    itemListElement: [
      { position: 1, item: absolute("/") },
      { position: 2, item: absolute("/blog") },
      { position: 3, item: absolute(page.path) },
    ],
  });
  expect(graph[1]).toMatchObject({
    "@type": "Article",
    headline: page.label,
    author: { name: "An editor" },
    datePublished: page.article!.publishedAt,
    image: page.article!.cover,
  });
  expect(JSON.parse(jsonLd({ headline: "</script>" }))).toEqual({
    headline: "</script>",
  });
  expect(jsonLd({ headline: "</script>" })).not.toContain("<");
  const custom = { ...page, image: page.article!.cover };
  expect(metadataFor(custom).openGraph).toMatchObject({
    type: "article",
    images: [page.article!.cover],
  });
});
it("uses approved canonical redirects in metadata and excludes duplicate and hidden pages", () => {
  expect(indexable(page)).toBe(true);
  expect(indexable({ ...page, noIndex: true })).toBe(false);
  const override = "https://beyondbravion.com/blog/updated";
  expect(indexable({ ...page, canonical: override })).toBe(false);
  expect(
    metadataFor({ ...page, canonical: override }).alternates?.canonical,
  ).toBe(override);
  for (const raw of [
    "bad path",
    "http://bad.test",
    "https://user@bad.test/",
    "javascript:alert(1)",
  ])
    expect(canonicalUrl(page.path, raw)).toBe(absolute(page.path));
});
it("limits measurement dimensions to known route families and approved services", () => {
  for (const path of [
    "/studio",
    "/preview/blog/sample",
    "/analytics/frame",
    "/get-a-quote?email=pii",
    "/blog/archive/results",
    "/services/unknown",
  ])
    expect(reportingPath(path)).toBeNull();
  expect(reportingPath("/portfolio/a-client-name")).toBe("/portfolio/project");
  expect(reportingPath("/blog/a-name")).toBe("/blog/article");
  expect(reportingPath("/services/branding")).toBe("/services/branding");
});
const fake = vi.hoisted(() => ({ info: vi.fn(), articles: vi.fn() }));
vi.mock("../../src/lib/seo/pages", () => ({
  publicPages: { "/": true, "/about": true },
  getPageInfo: fake.info,
}));
vi.mock("../../src/sanity/lib/articles", () => ({
  getArticlePage: fake.articles,
}));
vi.mock("../../src/sanity/lib/read", () => ({
  getServices: async () => [{ href: "/services/seo" }],
}));
vi.mock("../../src/sanity/lib/projects", () => ({
  getProjects: async () => [
    {
      href: "https://client.example",
      category: { slug: "client", title: "Client" },
    },
  ],
}));
beforeEach(() => {
  vi.clearAllMocks();
});
it("walks every article page, filters missing, hidden and duplicate records, and preserves upstream errors", async () => {
  vi.stubEnv("VERCEL_ENV", "production");
  vi.resetModules();
  try {
    const sitemap = (await import("../../src/app/sitemap")).default;
    fake.articles
      .mockResolvedValueOnce({
        articles: [{ slug: "first" }, { slug: "hidden" }, { slug: "alias" }],
        hasNext: true,
      })
      .mockResolvedValueOnce({
        articles: [{ slug: "last" }, { slug: "missing" }, { slug: "first" }],
        hasNext: false,
      });
    fake.info.mockImplementation(async (path: string) =>
      path.endsWith("/missing")
        ? null
        : {
            ...page,
            path,
            noIndex: path.endsWith("/hidden"),
            canonical: path.endsWith("/alias") ? absolute("/blog/first") : null,
          },
    );
    const urls = (await sitemap()).map((row) => row.url);
    expect(urls).toEqual(
      [
        "/",
        "/about",
        "/services/seo",
        "/portfolio/category/client",
        "/blog/first",
        "/blog/last",
      ].map(absolute),
    );
    expect(fake.articles).toHaveBeenCalledTimes(2);
    fake.articles.mockRejectedValueOnce(new Error("Upstream unavailable"));
    await expect(sitemap()).rejects.toThrow("Upstream unavailable");
  } finally {
    vi.unstubAllEnvs();
    vi.resetModules();
  }
});
