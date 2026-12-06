import { z } from "zod";
import { contentImage, type Dataset } from "../../sanity/lib/image";

const text = z.string().trim().min(1);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const topicSchema = z.object({ title: text, slug });
export type Topic = z.infer<typeof topicSchema>;
const cardSchema = topicSchema.extend({
  excerpt: text,
  author: text,
  publishedAt: z.iso.datetime({ offset: true }),
  category: topicSchema,
  cover: z.unknown(),
});
const block = z.object({
  _type: z.literal("block"),
  _key: z.string(),
  style: z.string().nullish(),
  listItem: z.string().nullish(),
  level: z.number().nullish(),
  children: z.array(
    z.object({
      _type: z.literal("span"),
      _key: z.string(),
      text: z.string(),
      marks: z.array(z.string()).nullish(),
    }),
  ),
  markDefs: z
    .array(
      z.object({
        _type: z.literal("link"),
        _key: z.string(),
        href: z.string().nullish(),
      }),
    )
    .nullish(),
});
const inlineImage = z.object({
  _type: z.literal("accessibleImage"),
  _key: z.string(),
  ref: z.unknown(),
  alt: z.string().nullish(),
  decorative: z.boolean().nullish(),
});
const articleSchema = z.object({
  body: z.array(z.discriminatedUnion("_type", [block, inlineImage])).min(1),
  seo: z
    .object({
      title: text.nullish(),
      description: text.nullish(),
      noIndex: z.boolean().nullish(),
    })
    .nullish(),
});

export function articleCard(row: unknown, dataset: Dataset) {
  const value = cardSchema.safeParse(row);
  if (!value.success) return null;
  const cover = contentImage(value.data.cover, dataset);
  return cover ? { ...value.data, cover } : null;
}
export type ArticleCard = NonNullable<ReturnType<typeof articleCard>>;

export function articleRecord(row: unknown, dataset: Dataset) {
  const card = articleCard(row, dataset);
  const value = articleSchema.safeParse(row);
  if (!card || !value.success) return null;
  const body = value.data.body
    .map((item) => {
      if (item._type === "accessibleImage") {
        const media = contentImage(item, dataset);
        return media
          ? { _type: "accessibleImage" as const, _key: item._key, media }
          : null;
      }
      return {
        ...item,
        style: item.style ?? "normal",
        listItem: item.listItem ?? undefined,
        level: item.level ?? undefined,
        children: item.children.map((span) => ({
          ...span,
          marks: span.marks ?? [],
        })),
        markDefs: item.markDefs ?? [],
      };
    })
    .filter((item) => item !== null);
  return body.length ? { ...card, body, seo: value.data.seo } : null;
}
export type Article = NonNullable<ReturnType<typeof articleRecord>>;
export const pageSize = 6;
export const browsePath = "/blog/archive/results";
export type Filters = { q: string; category: string; page: number };
export const firstPage: Filters = { q: "", category: "", page: 1 };
export function parseFilters(
  params: Record<string, string | string[] | undefined>,
): Filters | null {
  const result = z
    .object({
      q: z.string().trim().max(120).default(""),
      category: z.union([slug, z.literal("")]).default(""),
      page: z
        .string()
        .regex(/^[1-9]\d{0,6}$/)
        .default("1"),
    })
    .safeParse(params);
  return result.success
    ? { ...result.data, page: Number(result.data.page) }
    : null;
}
export function archiveHref({ q, category, page }: Filters) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (category) params.set("category", category);
  if (page > 1) params.set("page", String(page));
  return params.size
    ? browsePath + "?" + params.toString() + "#articles"
    : "/blog#articles";
}
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "long",
  timeZone: "UTC",
});
export function articleDate(value: string) {
  return dateFormat.format(new Date(value));
}
export function articleLink(value: unknown) {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const url = new URL(value, "https://beyondbravion.invalid");
    return ["http:", "https:", "mailto:", "tel:"].includes(url.protocol)
      ? value
      : null;
  } catch {
    return null;
  }
}
