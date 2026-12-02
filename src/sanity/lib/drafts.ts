import "server-only";
import { draftMode } from "next/headers";
import { notFound } from "next/navigation";
import { createClient } from "next-sanity";
import { sanityConfig } from "./config";

export function previewClient() {
  const settings = sanityConfig();
  const token = process.env.SANITY_API_READ_TOKEN;
  if (!settings || !token) return null;
  return createClient({
    ...settings,
    token,
    useCdn: false,
    perspective: "drafts",
  });
}
export async function authorizedDraftClient() {
  if (!(await draftMode()).isEnabled) notFound();
  return previewClient() ?? notFound();
}
