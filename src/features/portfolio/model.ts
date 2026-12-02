import { z } from "zod";

const text = z.string().trim().min(1);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const label = z.object({ title: text, slug });
const summary = label.extend({
  kind: z.enum(["client", "concept"]),
  category: label,
});
const imageRecord = z.object({
  ref: text,
  alt: z.string().nullish(),
  decorative: z.boolean().nullish(),
});
const project = summary.extend({
  brief: text,
  solution: text,
  gallery: z.array(imageRecord).min(1),
  services: z.array(label.nullable()).nullish(),
  externalUrl: z.url({ protocol: /^https?$/ }).nullish(),
  verifiedOutcome: text.nullish(),
  seo: z
    .object({
      title: text.nullish(),
      description: text.nullish(),
      noIndex: z.boolean().nullish(),
    })
    .nullish(),
});

type Dataset = { projectId: string; dataset: string };
export type ProjectImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
};
export type Entry = z.infer<typeof summary> & {
  href: string;
  description?: string;
  cover: ProjectImage | null;
};

function image(input: unknown, dataset: Dataset): ProjectImage | null {
  const record = imageRecord.safeParse(input);
  if (!record.success) return null;
  const { ref, alt, decorative } = record.data;
  const match =
    /^image-([a-zA-Z0-9]+)-([1-9]\d{0,4})x([1-9]\d{0,4})-(jpg|jpeg|png|webp|gif|avif)$/.exec(
      ref,
    );
  if (!match || (!decorative && !alt?.trim())) return null;
  const [, hash, width, height, format] = match;
  return {
    src: `https://cdn.sanity.io/images/${dataset.projectId}/${dataset.dataset}/${hash}-${width}x${height}.${format}`,
    width: Number(width),
    height: Number(height),
    alt: decorative ? "" : alt!.trim(),
  };
}
export function projectEntries(rows: unknown[], dataset: Dataset): Entry[] {
  return rows.flatMap((row) => {
    const parsed = summary.extend({ cover: z.unknown() }).safeParse(row);
    if (!parsed.success) return [];
    const { cover, ...item } = parsed.data;
    const thumbnail = image(cover, dataset);
    return thumbnail
      ? [{ ...item, href: "/portfolio/" + item.slug, cover: thumbnail }]
      : [];
  });
}
export function caseStudy(row: unknown, dataset: Dataset) {
  const parsed = project.safeParse(row);
  if (!parsed.success) return null;
  const { gallery, services, ...fields } = parsed.data;
  const media = gallery.flatMap((item) => image(item, dataset) ?? []);
  const [cover, ...additionalImages] = media;
  if (!cover) return null;
  return {
    ...fields,
    cover,
    additionalImages,
    services: (services ?? []).filter((item) => item !== null),
  };
}
export type CaseStudy = NonNullable<ReturnType<typeof caseStudy>>;
export function categories(entries: Entry[]) {
  return [
    ...new Map(
      entries.map(({ category }) => [category.slug, category]),
    ).values(),
  ].sort((a, b) => a.title.localeCompare(b.title));
}
export function kindLabel(kind: Entry["kind"]) {
  return kind === "client" ? "Client project" : "Concept project";
}
