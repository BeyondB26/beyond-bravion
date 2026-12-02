import "server-only";
import { createClient } from "next-sanity";
import { sanityConfig } from "./config";

export function publishedClient() {
  const settings = sanityConfig();
  return settings
    ? createClient({
        ...settings,
        useCdn: false,
        perspective: "published",
        token: process.env.SANITY_PUBLISHED_READ_TOKEN || undefined,
      })
    : null;
}

export const publishedCache = {
  cache: "force-cache" as const,
  next: { revalidate: 240, tags: ["sanity:published"] },
};
