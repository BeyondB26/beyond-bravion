import Image from "next/image";
import { SiteLink } from "@/components/shared/site-link";
import { articleDate, type ArticleCard } from "./model";
export function ArticleCards({ articles }: { articles: ArticleCard[] }) {
  return (
    <ul className="journal-cards">
      {articles.map((article) => (
        <li key={article.slug} data-arrival="">
          <article>
            <SiteLink
              className="journal-card bb-focus"
              href={"/blog/" + article.slug}
            >
              <div className="journal-thumbnail">
                <Image
                  {...article.cover}
                  alt={article.cover.alt}
                  sizes="(min-width: 900px) 30vw,(min-width: 650px) 46vw,94vw"
                />
              </div>
              <div className="journal-card-copy">
                <p className="journal-meta">
                  {article.category.title} ·{" "}
                  <time dateTime={article.publishedAt}>
                    {articleDate(article.publishedAt)}
                  </time>
                </p>
                <h3>{article.title}</h3>
                <p>{article.excerpt}</p>
              </div>
            </SiteLink>
          </article>
        </li>
      ))}
    </ul>
  );
}
