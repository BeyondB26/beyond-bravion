import type { Metadata } from "next";
import { parseSiteOrigin } from "@/lib/env/site-origin";
import { brand } from "@/config/brand";

export const siteOrigin = parseSiteOrigin(
  process.env.NEXT_PUBLIC_SITE_URL || "https://beyondbravion.com",
)!;
if (siteOrigin.origin !== "https://beyondbravion.com")
  throw new Error(
    "Set NEXT_PUBLIC_SITE_URL to the approved canonical origin https://beyondbravion.com.",
  );
export const indexDeployment = process.env.VERCEL_ENV === "production";
export function absolute(path: string) {
  return new URL(path, siteOrigin).href;
}
export function canonicalUrl(path: string, override?: string | null) {
  if (override) {
    try {
      const url = new URL(override);
      if (
        url.protocol === "https:" &&
        !url.username &&
        !url.password &&
        !url.hash
      )
        return url.href;
    } catch {
      /* An invalid override falls back to the public page. */
    }
  }
  return absolute(path);
}
export type PageInfo = {
  title: string;
  description: string;
  path: string;
  label: string;
  noIndex?: boolean | null;
  canonical?: string | null;
  image?: string;
  article?: { author: string; publishedAt: string; cover: string };
  service?: boolean;
};
export function indexable(page: PageInfo) {
  return (
    !page.noIndex &&
    canonicalUrl(page.path, page.canonical) === absolute(page.path)
  );
}
export function metadataFor(page: PageInfo): Metadata {
  const { title, description } = page;
  const url = canonicalUrl(page.path, page.canonical);
  const images = [
    page.image ??
      absolute("/share" + (page.path === "/" ? "/home" : page.path)),
  ];
  const index = indexDeployment && indexable(page);
  return {
    title,
    description,
    alternates: { canonical: url },
    robots: { index, follow: index },
    openGraph: {
      title,
      description,
      url,
      siteName: brand.name,
      images,
      ...(page.article
        ? {
            type: "article" as const,
            publishedTime: page.article.publishedAt,
            authors: [page.article.author],
          }
        : { type: "website" as const }),
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
export function graphFor(page: PageInfo) {
  const org = absolute("/#organization"),
    url = absolute(page.path);
  const nodes: Record<string, unknown>[] = [];
  if (page.path === "/") {
    nodes.push(
      {
        "@type": "Organization",
        "@id": org,
        name: brand.name,
        url,
        logo: absolute(brand.logo),
      },
      {
        "@type": "WebSite",
        "@id": absolute("/#website"),
        name: brand.name,
        url,
        publisher: { "@id": org },
      },
    );
  } else {
    const crumbs = [{ name: "Home", item: absolute("/") }];
    const section = page.path.split("/")[1]!;
    if (page.path.split("/").length > 2)
      crumbs.push({
        name: section[0]!.toUpperCase() + section.slice(1),
        item: absolute("/" + section),
      });
    crumbs.push({ name: page.label, item: url });
    nodes.push({
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        ...c,
      })),
    });
  }
  if (page.service)
    nodes.push({
      "@type": "Service",
      url,
      name: page.label,
      description: page.description,
      provider: { "@type": "Organization", "@id": org, name: brand.name },
    });
  if (page.article)
    nodes.push({
      "@type": "Article",
      headline: page.label,
      mainEntityOfPage: url,
      datePublished: page.article.publishedAt,
      image: page.article.cover,
      author: { "@type": "Person", name: page.article.author },
      publisher: { "@type": "Organization", "@id": org, name: brand.name },
    });
  return { "@context": "https://schema.org", "@graph": nodes };
}
export function jsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
