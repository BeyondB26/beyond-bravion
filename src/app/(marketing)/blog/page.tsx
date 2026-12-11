import { pageMetadata } from "@/lib/seo/pages";
import { PageData } from "@/lib/seo/page-data";
import { getArticleCategories, getArticlePage } from "@/sanity/lib/articles";
import { BlogIndex } from "@/features/blog/blog-index";
import { firstPage } from "@/features/blog/model";
export const revalidate = 240;
export async function generateMetadata() {
  return pageMetadata("/blog");
}
export default async function BlogPage() {
  const [page, categories] = await Promise.all([
    getArticlePage(),
    getArticleCategories(),
  ]);
  return (
    <>
      <PageData path={"/blog"} />
      <BlogIndex {...page} categories={categories} filters={firstPage} />
    </>
  );
}
