import { Container } from "@/components/shared/container";
import { EditorialHero } from "@/components/sections/editorial-hero";
import { EditorialMotion } from "@/components/sections/editorial-motion";
import { SiteLink } from "@/components/shared/site-link";
import { SectionHeading } from "@/components/shared/section-heading";
import { ContactBand } from "@/components/sections/contact-band";
import { BookOpen, Search } from "lucide-react";
import { ArticleCards } from "./article-cards";
import {
  archiveHref,
  browsePath,
  type Filters,
  type Topic,
  type ArticleCard,
} from "./model";
type Props = {
  articles: ArticleCard[];
  categories: Topic[];
  hasNext: boolean;
  filters: Filters;
};
export function BlogIndex({ articles, categories, hasNext, filters }: Props) {
  const filtered = Boolean(filters.q || filters.category);
  return (
    <div className="agency-home">
      <EditorialHero
        motif="seo"
        title="Blog"
        intro="Notes on planning a website, shaping a brand and creating the content that brings both to life."
        image="/blog/journal.webp"
        action={
          articles.length
            ? { href: "#articles", label: "Explore articles" }
            : undefined
        }
      />
      <section
        id="articles"
        className="home-block journal-index"
        aria-labelledby="articles-title"
      >
        <Container>
          <header className="journal-index-head">
            <div>
              <p className="home-kicker">{filtered ? "Search" : "Journal"}</p>
              <SectionHeading className="home-heading" id="articles-title">
                {filtered ? "Search results" : "Latest articles"}
              </SectionHeading>
            </div>
            {(categories.length > 0 || filtered || articles.length > 0) && (
              <form
                role="search"
                aria-label="Blog articles"
                className="journal-search"
                action={browsePath + "#articles"}
                method="get"
              >
                <label>
                  Search articles
                  <input
                    name="q"
                    type="search"
                    defaultValue={filters.q}
                    maxLength={120}
                  />
                </label>
                <label>
                  Category
                  <select name="category" defaultValue={filters.category}>
                    <option value="">All topics</option>
                    {categories.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </label>
                <button type="submit" className="bb-focus">
                  <Search aria-hidden size={16} />
                  Search
                </button>
              </form>
            )}
          </header>
          {articles.length ? (
            <ArticleCards articles={articles} />
          ) : (
            <div className="journal-empty" data-arrival="">
              <BookOpen aria-hidden size={32} />
              <div>
                <h3>
                  {filtered
                    ? "No matching articles"
                    : "The first article is on its way"}
                </h3>
                <p>
                  {filtered
                    ? "Try another search term or browse every topic."
                    : "While the first issue takes shape, explore the studio’s recent client projects."}
                </p>
                <SiteLink
                  className="home-text-link bb-focus"
                  href={filtered ? "/blog" : "/portfolio"}
                >
                  {filtered ? "Browse all articles" : "Explore the portfolio"}
                </SiteLink>
              </div>
            </div>
          )}
          {(hasNext || filters.page > 1) && (
            <nav className="journal-pagination" aria-label="Article pages">
              {filters.page > 1 && (
                <SiteLink
                  rel="prev"
                  className="bb-focus"
                  href={archiveHref({ ...filters, page: filters.page - 1 })}
                >
                  Previous page
                </SiteLink>
              )}
              <span aria-current="page">Page {filters.page}</span>
              {hasNext && (
                <SiteLink
                  rel="next"
                  className="bb-focus"
                  href={archiveHref({ ...filters, page: filters.page + 1 })}
                >
                  Next page
                </SiteLink>
              )}
            </nav>
          )}
        </Container>
      </section>
      <ContactBand headingId="blog-contact" />
      <EditorialMotion />
    </div>
  );
}
