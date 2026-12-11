import "server-only";
import { cache } from "react";
import { catalog } from "@/features/services/catalog";
import { publishedCache, publishedClient } from "./public-client";
import { serviceList, serviceRecord, settingsSchema } from "./content-model";
import { SERVICE_LIST_QUERY, SERVICE_QUERY, SETTINGS_QUERY } from "./queries";

export const getServices = cache(async () => {
  const client = publishedClient();
  if (!client) return catalog;
  return serviceList(
    await client.fetch(
      SERVICE_LIST_QUERY,
      { slugs: catalog.map((s) => s.slug) },
      publishedCache,
    ),
  );
});
export const getService = cache(async (slug: string) => {
  const base = catalog.find((s) => s.slug === slug);
  if (!base) return null;
  const client = publishedClient();
  if (!client)
    return {
      ...base,
      seo: null,
      seoTitle: null,
      seoDescription: null,
      noIndex: null,
    };
  return serviceRecord(
    slug,
    await client.fetch(SERVICE_QUERY, { slug }, publishedCache),
  );
});
export const getSettings = cache(async () => {
  const client = publishedClient();
  if (!client) return null;
  return settingsSchema.parse(
    await client.fetch(SETTINGS_QUERY, {}, publishedCache),
  );
});
