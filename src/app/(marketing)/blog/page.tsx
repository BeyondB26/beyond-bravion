import { getArticleCategories, getArticlePage } from "@/sanity/lib/articles";
import { BlogIndex } from "@/features/blog/blog-index";
import { firstPage } from "@/features/blog/model";
export const revalidate = 240;
export const metadata = {
  title: "Blog | BeyondBravion",
  description:
    "Practical articles on website planning, brand identity and digital content from BeyondBravion.",
};
export default async function BlogPage() {
  const [page, categories] = await Promise.all([
    getArticlePage(),
    getArticleCategories(),
  ]);
  return <BlogIndex {...page} categories={categories} filters={firstPage} />;
}
