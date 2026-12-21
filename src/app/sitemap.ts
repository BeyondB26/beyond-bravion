import type { MetadataRoute } from "next";
import { getPageInfo, publicPages } from "@/lib/seo/pages";
import { absolute, indexable, indexDeployment } from "@/lib/seo/site";
import { getServices } from "@/sanity/lib/read";
import { getProjects } from "@/sanity/lib/projects";
import { categories } from "@/features/portfolio/model";
import { getArticlePage } from "@/sanity/lib/articles";
export const revalidate = 240;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!indexDeployment) return [];
  const [services, projects] = await Promise.all([
    getServices(),
    getProjects(),
  ]);
  const paths = new Set([
    ...Object.keys(publicPages),
    ...services.map((s) => s.href),
    ...categories(projects).map((c) => "/portfolio/category/" + c.slug),
    ...projects
      .filter((p) => p.href.startsWith("/portfolio/"))
      .map((p) => p.href),
  ]);
  let hasArticles = false;
  for (let number = 1; ; number++) {
    const page = await getArticlePage("", "", number);
    for (const article of page.articles) {
      hasArticles = true;
      paths.add("/blog/" + article.slug);
    }
    if (!page.hasNext) break;
  }
  if (!hasArticles) paths.delete("/blog");
  const candidates = [...paths],
    result: MetadataRoute.Sitemap = [];
  for (let start = 0; start < candidates.length; start += 12) {
    const pages = await Promise.all(
      candidates.slice(start, start + 12).map(getPageInfo),
    );
    for (const page of pages)
      if (page && indexable(page))
        result.push({
          url: absolute(page.path),
          changeFrequency:
            page.path === "/" ||
            page.path === "/blog" ||
            page.path === "/portfolio"
              ? "weekly"
              : "monthly",
          priority:
            page.path === "/"
              ? 1
              : page.path === "/services" || page.path.startsWith("/services/")
                ? 0.9
                : page.path === "/contact"
                  ? 0.7
                  : 0.8,
        });
  }
  return result;
}
