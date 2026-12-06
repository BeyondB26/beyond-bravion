import "server-only";
import { cache } from "react";
import {
  articleRecord,
  articleCard,
  pageSize,
  topicSchema,
} from "@/features/blog/model";
import { publishedCache, publishedClient } from "./public-client";
import {
  ARTICLE_CATEGORIES_QUERY,
  ARTICLE_PAGE_QUERY,
  ARTICLE_QUERY,
} from "./queries";
import { sanityConfig } from "./config";
export const getArticlePage = cache(
  async (q = "", category = "", page = 1, exclude = "") => {
    const cms = sanityConfig(),
      client = publishedClient();
    if (!cms || !client) return { articles: [], hasNext: false };
    const start = (page - 1) * pageSize;
    const rows = await client.fetch(
      ARTICLE_PAGE_QUERY,
      {
        q: q.toLowerCase(),
        category,
        start,
        end: start + pageSize + 1,
        exclude,
      },
      publishedCache,
    );
    return {
      articles: rows
        .slice(0, pageSize)
        .flatMap((row) => articleCard(row, cms) ?? []),
      hasNext: rows.length > pageSize,
    };
  },
);
export const getArticleCategories = cache(async () => {
  const client = publishedClient();
  if (!client) return [];
  return topicSchema
    .array()
    .parse(await client.fetch(ARTICLE_CATEGORIES_QUERY, {}, publishedCache));
});
export const getArticle = cache(async (slug: string) => {
  const cms = sanityConfig(),
    client = publishedClient();
  if (!cms || !client) return null;
  return articleRecord(
    await client.fetch(ARTICLE_QUERY, { slug, preview: false }, publishedCache),
    cms,
  );
});
