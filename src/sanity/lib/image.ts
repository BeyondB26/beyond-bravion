import { z } from "zod";
export const imageRecord = z.object({
  ref: z.string().trim().min(1),
  alt: z.string().nullish(),
  decorative: z.boolean().nullish(),
});
export type Dataset = { projectId: string; dataset: string };
export type ContentImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
};
export function contentImage(
  input: unknown,
  dataset: Dataset,
): ContentImage | null {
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
