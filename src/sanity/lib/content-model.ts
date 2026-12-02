import { z } from "zod";
import { catalog } from "../../features/services/catalog";

const text = z.string().trim().min(1);
const summary = z.object({ slug: text, title: text, summary: text });
const topic = z
  .object({ title: text, description: text })
  .transform(({ title, description }): readonly [string, string] => [
    title,
    description,
  ]);
const faq = z
  .object({ question: text, answer: text })
  .transform(({ question, answer }): readonly [string, string] => [
    question,
    answer,
  ]);
const secureUrl = z.url({ protocol: /^https$/ });
const seo = z
  .object({
    title: text.nullish(),
    description: text.nullish(),
    noIndex: z.boolean().nullish(),
  })
  .nullish();
export const settingsSchema = z
  .object({
    tagline: text.nullish(),
    businessEmail: z.email().nullish(),
    phone: text.nullish(),
    whatsapp: secureUrl.nullish(),
    socialLinks: z.array(z.object({ label: text, url: secureUrl })).nullish(),
    seo,
    faqs: z.array(faq.nullable()).nullish(),
  })
  .nullable();
const record = summary.extend({
  overview: text,
  cta: text,
  deliverables: z.array(topic).min(1),
  process: z.array(topic).min(1),
  faqs: z.array(faq.nullable()).nullish(),
  related: text.nullish(),
  seo,
});
export function serviceList(value: unknown) {
  const rows = z.array(summary).parse(value);
  return catalog.flatMap(({ slug, href, image }) => {
    const row = rows.find((candidate) => candidate.slug === slug);
    return row
      ? [{ slug, href, image, label: row.title, summary: row.summary }]
      : [];
  });
}
export function serviceRecord(slug: string, value: unknown) {
  if (value === null) return null;
  const base = catalog.find((item) => item.slug === slug);
  if (!base) return null;
  const row = record.parse(value);
  if (row.slug !== slug) throw new Error("Unexpected CMS service slug.");
  return {
    ...base,
    label: row.title,
    summary: row.summary,
    overview: row.overview,
    deliverables: row.deliverables,
    process: row.process,
    faqs: (row.faqs ?? []).filter((f) => f !== null),
    cta: row.cta,
    related: catalog.find((s) => s.slug === row.related)?.href,
    seoTitle: row.seo?.title,
    seoDescription: row.seo?.description,
    noIndex: row.seo?.noIndex,
  };
}
