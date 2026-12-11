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
    "Explore BeyondBravion’s branding, web development, social media design, SEO and website maintenance services.",
  ],
  "/services": [
    "Services",
    "Design, Development & Marketing Services | BeyondBravion",
    "Compare BeyondBravion’s five services, from web development and brand identity to campaign design, SEO and ongoing website maintenance.",
  ],
  "/portfolio": [
    "Portfolio",
    "Portfolio | BeyondBravion",
    "Explore BeyondBravion’s client websites and published case studies.",
  ],
  "/blog": [
    "Blog",
    "Blog | BeyondBravion",
    "Practical articles on website planning, brand identity and digital content from BeyondBravion.",
  ],
  "/about": [
    "About BeyondBravion",
    "About the Studio | BeyondBravion",
    "Explore how BeyondBravion brings brand identity, web design and digital marketing together, from a project brief to handover.",
  ],
  "/contact": [
    "Contact",
    "Contact | BeyondBravion",
    "Send a general inquiry to the BeyondBravion studio.",
  ],
  "/get-a-quote": [
    "Get a Quote",
    "Get a Quote | BeyondBravion",
    "Build your project brief and request a quote from BeyondBravion.",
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
                "Explore " +
                item.title +
                " projects in the BeyondBravion portfolio.",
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
