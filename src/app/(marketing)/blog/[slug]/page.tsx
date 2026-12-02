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
  const article = (await getArticle((await params).slug)) ?? notFound();
  return {
    title: article.seo?.title ?? article.title + " | BeyondBravion",
    description: article.seo?.description ?? article.excerpt,
    ...(article.seo?.noIndex
      ? { robots: { index: false, follow: false } }
      : {}),
  };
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
    <ArticleDetail article={article} related={related.articles.slice(0, 3)} />
  );
}
