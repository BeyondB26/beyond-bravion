export const apiVersion = "2025-02-19";

// Next.js inlines these public identifiers in Studio. Tokens belong only in server modules.
export function sanityConfig() {
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID?.trim();
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET?.trim();
  if (!projectId && !dataset) return null;
  if (
    !projectId ||
    !/^[a-z0-9-]+$/.test(projectId) ||
    !dataset ||
    !/^[a-z0-9][a-z0-9_-]{0,63}$/.test(dataset)
  ) {
    throw new Error("Set a valid Sanity project ID and dataset together.");
  }
  return { projectId, dataset, apiVersion };
}
