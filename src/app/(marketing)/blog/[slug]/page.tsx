import { pageMetadata } from "@/lib/seo/pages";
import { PageData } from "@/lib/seo/page-data";
import { notFound } from "next/navigation";
import { getArticle, getArticlePage } from "@/sanity/lib/articles";
import { ArticleDetail } from "@/features/blog/article-detail";
export const dynamic = "force-static";
export const revalidate = 240;
export async function generateStaticParams() {
  return (await getArticlePage()).articles.map(({ slug }) => ({ slug }));
}
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  return pageMetadata("/blog/" + (await params).slug);
}
export default async function ArticlePage({ params }: Props) {
  const article = (await getArticle((await params).slug)) ?? notFound();
  const related = await getArticlePage(
    "",
    article.category.slug,
    1,
    article.slug,
  );
  return (
    <>
      <PageData path={"/blog/" + article.slug} />
      <ArticleDetail article={article} related={related.articles.slice(0, 3)} />
    </>
  );
}
