import "server-only";
import { cache } from "react";
import { notFound } from "next/navigation";
import { getService, getSettings } from "@/sanity/lib/read";
import { getProjects, getProject } from "@/sanity/lib/projects";
import { getArticle } from "@/sanity/lib/articles";
import { categories } from "@/features/portfolio/model";
import { editorialFields } from "./editor";
import { metadataFor, type PageInfo } from "./site";

export const publicPages = {
  "/": [
    "Home",
    "BeyondBravion | Brand Design, Websites & Digital Marketing",
    "BeyondBravion pairs brand identity, custom web development, social media design, SEO, and website maintenance to build cohesive digital growth.",
  ],
  "/services": [
    "Services",
    "Design, Development & Marketing Services | BeyondBravion",
    "Compare BeyondBravion’s five services across custom web development, brand identity design, social media campaigns, SEO, and ongoing website maintenance.",
  ],
  "/portfolio": [
    "Portfolio",
    "Portfolio | BeyondBravion",
    "Explore verified client websites and creative case studies designed and built by BeyondBravion across business and personal brands.",
  ],
  "/blog": [
    "Blog",
    "Blog | BeyondBravion",
    "Read practical guides from BeyondBravion on brand strategy, custom website planning, technical SEO, and digital marketing.",
  ],
  "/about": [
    "About BeyondBravion",
    "About the Studio | BeyondBravion",
    "Explore how BeyondBravion brings brand identity, custom web design, and digital marketing together from initial brief to launch and ongoing support.",
  ],
  "/contact": [
    "Contact",
    "Contact | BeyondBravion",
    "Contact the BeyondBravion studio to discuss brand identity, custom websites, social media design, or digital marketing support.",
  ],
  "/get-a-quote": [
    "Get a Quote",
    "Get a Quote | BeyondBravion",
    "Build your project brief and request a tailored quote from BeyondBravion for web development, branding, SEO, social media design, or maintenance.",
  ],
} as const;
export const getPageInfo = cache(
  async (path: string): Promise<PageInfo | null> => {
    if (Object.hasOwn(publicPages, path)) {
      const [label, title, description] =
        publicPages[path as keyof typeof publicPages];
      const seo = path === "/" ? (await getSettings())?.seo : undefined;
      return {
        path,
        label,
        title: seo?.title ?? title,
        description: seo?.description ?? description,
        ...editorialFields(seo),
      };
    }
    const match =
      /^\/(services|portfolio|portfolio\/category|blog)\/([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(
        path,
      );
    if (!match) return null;
    const slug = match[2]!;
    switch (match[1]) {
      case "services": {
        const service = await getService(slug);
        return (
          service && {
            path,
            label: service.label,
            title:
              service.seoTitle ?? service.label + " Services | BeyondBravion",
            description: service.seoDescription ?? service.summary,
            ...editorialFields(service.seo),
            service: true,
          }
        );
      }
      case "portfolio/category": {
        const item = categories(await getProjects()).find(
          (c) => c.slug === slug,
        );
        return item
          ? {
              path,
              label: item.title,
              title: item.title + " Portfolio | BeyondBravion",
              description:
                "Browse " +
                item.title.toLowerCase() +
                " designed and developed by BeyondBravion with bespoke branding, responsive layouts, and clean performance.",
            }
          : null;
      }
      case "portfolio": {
        const p = await getProject(slug);
        if (!p) return null;
        const fields = editorialFields(p.seo);
        return {
          path,
          label: p.title,
          title: p.seo?.title ?? p.title + " | BeyondBravion",
          description: p.seo?.description ?? p.brief,
          ...fields,
          image: fields.image ?? p.cover.src,
        };
      }
      case "blog": {
        const a = await getArticle(slug);
        if (!a) return null;
        const fields = editorialFields(a.seo);
        return {
          path,
          label: a.title,
          title: a.seo?.title ?? a.title + " | BeyondBravion",
          description: a.seo?.description ?? a.excerpt,
          ...fields,
          image: fields.image ?? a.cover.src,
          article: {
            author: a.author,
            publishedAt: a.publishedAt,
            cover: a.cover.src,
          },
        };
      }
      default:
        return null;
    }
  },
);
export async function pageMetadata(path: string) {
  return metadataFor((await getPageInfo(path)) ?? notFound());
}
