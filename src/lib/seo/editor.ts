import { z } from "zod";
import { contentImage } from "@/sanity/lib/image";
import { sanityConfig } from "@/sanity/lib/config";
const text = z.string().trim().min(1);
export const editorSeo = z
  .object({
    title: text.nullish(),
    description: text.nullish(),
    noIndex: z.boolean().nullish(),
    canonical: z.string().nullish(),
    socialImage: z.unknown().optional(),
  })
  .nullish();
export function editorialFields(seo: z.infer<typeof editorSeo>) {
  const cms = sanityConfig();
  return {
    noIndex: seo?.noIndex,
    canonical: seo?.canonical,
    image: cms ? contentImage(seo?.socialImage, cms)?.src : undefined,
  };
}
