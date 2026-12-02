import { SectionHeading } from "@/components/shared/section-heading";
import Image from "next/image";
import { PortableText } from "next-sanity";
import { ChevronRight } from "lucide-react";
import { Container } from "@/components/shared/container";
import { SiteLink } from "@/components/shared/site-link";
import { EditorialMotion } from "@/components/sections/editorial-motion";
import { ArticleCards } from "./article-cards";
import {
  articleDate,
  articleLink,
  type Article,
  type ArticleCard,
} from "./model";
type ImageBlock = Extract<
  Article["body"][number],
  { _type: "accessibleImage" }
>;

export function ArticleDetail({
  article,
  related = [],
}: {
  article: Article;
  related?: ArticleCard[];
}) {
  return (
    <article className="agency-home journal-story">
      <header className="journal-masthead">
        <Container>
          <nav aria-label="Breadcrumb" className="editorial-crumb">
            <SiteLink href="/" className="bb-focus">
              Home
            </SiteLink>
            <ChevronRight size={14} aria-hidden />
            <SiteLink href="/blog" className="bb-focus">
              Blog
            </SiteLink>
            <ChevronRight size={14} aria-hidden />
            <span aria-current="page">{article.title}</span>
          </nav>
          <div className="journal-lead">
            <div>
              <p className="home-kicker">{article.category.title}</p>
              <h1 className="hero-title">
                <span>{article.title}</span>
              </h1>
              <p className="hero-intro">{article.excerpt}</p>
              <p className="journal-byline">
                By {article.author} <span aria-hidden>·</span>{" "}
                <time dateTime={article.publishedAt}>
                  {articleDate(article.publishedAt)}
                </time>
              </p>
            </div>
            <div className="journal-cover">
              <Image
                {...article.cover}
                alt={article.cover.alt}
                preload
                sizes="(min-width:900px) 40vw, 95vw"
              />
            </div>
          </div>
        </Container>
      </header>
      <Container>
        <div className="journal-prose">
          <PortableText
            value={article.body}
            components={{
              block: { h1: ({ children }) => <h2>{children}</h2> },
              marks: {
                link: ({ value, children }) => {
                  const href = articleLink(value?.href);
                  return href ? (
                    <a className="bb-focus" href={href}>
                      {children}
                    </a>
                  ) : (
                    <>{children}</>
                  );
                },
              },
              types: {
                accessibleImage: ({ value }: { value: ImageBlock }) => (
                  <Image
                    {...value.media}
                    alt={value.media.alt}
                    sizes="(min-width: 850px) 720px, 92vw"
                  />
                ),
              },
            }}
          />
        </div>
      </Container>
      <section className="journal-related" aria-labelledby="next-read">
        <Container>
          <div className="portfolio-section-head">
            <SectionHeading id="next-read" className="home-heading">
              {related.length ? "Related articles" : "More from the studio"}
            </SectionHeading>
            <SiteLink className="home-text-link bb-focus" href="/blog">
              All articles
            </SiteLink>
          </div>
          {related.length ? (
            <ArticleCards articles={related} />
          ) : (
            <SiteLink className="home-text-link bb-focus" href="/services">
              Explore our services
            </SiteLink>
          )}
        </Container>
      </section>
      <section className="home-contact" aria-labelledby="article-contact">
        <Container className="contact-layout">
          <SectionHeading id="article-contact" className="home-heading">
            Planning your next project?
          </SectionHeading>
          <SiteLink className="home-button bb-focus" href="/get-a-quote">
            Discuss your brief
          </SiteLink>
        </Container>
      </section>
      <EditorialMotion />
    </article>
  );
}
