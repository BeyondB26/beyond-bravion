import { expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { sampleArticle } from "../fixtures/blog";
import { PageData } from "../../src/lib/seo/page-data";
import { getPageInfo, pageMetadata } from "../../src/lib/seo/pages";
vi.mock("server-only", () => ({}));
const content = vi.hoisted(() => ({ article: vi.fn(), project: vi.fn() }));
vi.mock("../../src/sanity/lib/articles", () => ({
  getArticle: content.article,
}));
vi.mock("../../src/sanity/lib/projects", () => ({
  getProject: content.project,
  getProjects: async () => [],
}));
it("renders a published sample article's SEO image, byline and date in server HTML", async () => {
  vi.stubEnv("NEXT_PUBLIC_SANITY_PROJECT_ID", "offlinefixture");
  vi.stubEnv("NEXT_PUBLIC_SANITY_DATASET", "staging");
  try {
    const path = "/blog/" + sampleArticle.slug;
    content.article.mockResolvedValue({
      ...sampleArticle,
      seo: {
        title: "Editorial title",
        description: "Approved excerpt.",
        socialImage: { ref: "image-abc-1200x630-png", alt: "Feature art" },
        noIndex: true,
      },
    });
    const meta = await pageMetadata(path);
    expect(meta).toMatchObject({
      title: "Editorial title",
      description: "Approved excerpt.",
      robots: { index: false },
      openGraph: {
        type: "article",
        images: [
          "https://cdn.sanity.io/images/offlinefixture/staging/abc-1200x630.png",
        ],
      },
    });
    const html = renderToStaticMarkup(await PageData({ path }));
    expect(html).toContain('type="application/ld+json"');
    const graph = JSON.parse(
      html.slice(html.indexOf(">") + 1, html.lastIndexOf("</script>")),
    )["@graph"];
    expect(graph[1]).toMatchObject({
      "@type": "Article",
      headline: sampleArticle.title,
      datePublished: sampleArticle.publishedAt,
      author: { name: sampleArticle.author },
    });
  } finally {
    vi.unstubAllEnvs();
  }
});
it("keeps missing content out of the graph and honors case-study canonical overrides", async () => {
  content.project.mockResolvedValueOnce(null);
  expect(await getPageInfo("/portfolio/missing")).toBeNull();
  content.project.mockResolvedValue({
    title: "Studio",
    brief: "A studio site",
    cover: { src: "https://cdn.sanity.io/cover.jpg" },
    seo: { canonical: "https://beyondbravion.com/portfolio/revised" },
  });
  expect(await pageMetadata("/portfolio/earlier")).toMatchObject({
    alternates: { canonical: "https://beyondbravion.com/portfolio/revised" },
    robots: { index: false },
  });
});
