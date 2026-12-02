import { notFound, redirect } from "next/navigation";
import { getArticleCategories, getArticlePage } from "@/sanity/lib/articles";
import { BlogIndex } from "@/features/blog/blog-index";
import { parseFilters } from "@/features/blog/model";
export const metadata = {
  title: "Browse articles | BeyondBravion",
  robots: { index: false, follow: true },
};
export default async function BrowsePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = parseFilters(await searchParams) ?? notFound();
  if (!filters.q && !filters.category && filters.page === 1)
    redirect("/blog#articles");
  const [page, categories] = await Promise.all([
    getArticlePage(filters.q, filters.category, filters.page),
    getArticleCategories(),
  ]);
  if (
    (filters.page > 1 && !page.articles.length) ||
    (filters.category && !categories.some((c) => c.slug === filters.category))
  )
    notFound();
  return <BlogIndex {...page} categories={categories} filters={filters} />;
}
