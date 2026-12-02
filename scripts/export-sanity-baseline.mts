import { mkdir, writeFile } from "node:fs/promises";
import { catalog } from "../src/features/services/catalog.ts";
import { initialFaqs } from "../src/features/company/home-faqs.ts";
import { brand } from "../src/config/brand.ts";

const documents: Record<string, unknown>[] = [];
function faqRefs(prefix: string, faqs: readonly (readonly string[])[]) {
  return faqs.map(([question, answer], i) => {
    const id = `faq-${prefix}-${i + 1}`;
    documents.push({ _id: id, _type: "faq", question, answer });
    return { _key: id, _type: "reference", _ref: id };
  });
}
function topics(rows: readonly (readonly [string, string])[]) {
  return rows.map(([title, description], i) => ({
    _key: `row-${i + 1}`,
    _type: "topic",
    title,
    description,
  }));
}
for (const s of catalog) {
  documents.push({
    _id: `service-${s.slug}`,
    _type: "service",
    title: s.label,
    slug: { _type: "slug", current: s.slug },
    summary: s.summary,
    overview: s.overview,
    cta: s.cta,
    process: topics(s.process),
    deliverables: topics(s.deliverables),
    faqs: faqRefs(s.slug, s.faqs),
    related: {
      _type: "reference",
      _ref: "service-" + s.related.split("/").pop(),
      _weak: true,
    },
    seo: {
      _type: "seo",
      title: s.label + " Services | BeyondBravion",
      description: s.summary,
    },
  });
}
documents.push({
  _type: "siteSettings",
  _id: "siteSettings",
  brandName: brand.name,
  tagline: brand.tagline,
  homeFaqs: faqRefs("home", initialFaqs),
});
await mkdir(".sanity", { recursive: true });
await writeFile(
  ".sanity/baseline.ndjson",
  documents.map((document) => JSON.stringify(document)).join("\n") + "\n",
);
console.log(
  `Wrote ${documents.length} approved baseline documents to .sanity/baseline.ndjson.`,
);
