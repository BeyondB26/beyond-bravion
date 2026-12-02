import { defineEnableDraftMode } from "next-sanity/draft-mode";
import { previewClient } from "@/sanity/lib/drafts";

export async function GET(request: Request) {
  const client = previewClient();
  if (!client)
    return new Response("Preview unavailable.", {
      status: 503,
      headers: { "Cache-Control": "private, no-store" },
    });
  const response = await defineEnableDraftMode({ client }).GET(request);
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
