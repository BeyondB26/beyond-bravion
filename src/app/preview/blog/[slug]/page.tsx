import { notFound } from "next/navigation";
import { VisualEditing } from "next-sanity/visual-editing";
import { authorizedDraftClient } from "@/sanity/lib/drafts";
import { sanityConfig } from "@/sanity/lib/config";
import { ARTICLE_QUERY } from "@/sanity/lib/queries";
import { articleRecord } from "@/features/blog/model";
import { ArticleDetail } from "@/features/blog/article-detail";
import "../../../(marketing)/editorial.css";
import "../../../(marketing)/blog/blog.css";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Article preview | BeyondBravion",
  robots: { index: false, follow: false },
};
export default async function PreviewArticle({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const client = await authorizedDraftClient();
  const row =
    (await client.fetch(
      ARTICLE_QUERY,
      { slug: (await params).slug, preview: true },
      { cache: "no-store" },
    )) ?? notFound();
  const article = articleRecord(row, sanityConfig() ?? notFound());
  return (
    <main>
      <div className="bb-container flex items-center justify-between py-4">
        <strong>Editorial preview</strong>
        <form action="/api/draft/disable" method="post">
          <button className="bb-focus underline" type="submit">
            Exit preview
          </button>
        </form>
      </div>
      {article ? (
        <ArticleDetail article={article} />
      ) : (
        <section className="bb-container py-12">
          <h1>This draft needs more content</h1>
          <p>
            Complete the title, excerpt, author, date, category, cover and
            article body in Studio.
          </p>
        </section>
      )}
      <VisualEditing />
    </main>
  );
}
