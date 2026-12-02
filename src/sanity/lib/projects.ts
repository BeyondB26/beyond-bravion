import "server-only";
import { cache } from "react";
import { clientSites } from "@/features/portfolio/client-sites";
import { caseStudy, projectEntries } from "@/features/portfolio/model";
import { publishedClient, publishedCache } from "./public-client";
import { PROJECT_LIST_QUERY, PROJECT_QUERY } from "./queries";

export const getProjects = cache(async () => {
  const client = publishedClient();
  if (!client) return clientSites;
  const { projectId, dataset } = client.config();
  return projectEntries(
    await client.fetch(PROJECT_LIST_QUERY, {}, publishedCache),
    { projectId: projectId!, dataset: dataset! },
  );
});
export const getProject = cache(async (slug: string) => {
  const client = publishedClient();
  if (!client) return null;
  const { projectId, dataset } = client.config();
  return caseStudy(
    await client.fetch(PROJECT_QUERY, { slug }, publishedCache),
    { projectId: projectId!, dataset: dataset! },
  );
});
