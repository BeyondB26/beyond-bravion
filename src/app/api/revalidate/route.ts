import { revalidatePath, revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";
import { parseBody } from "next-sanity/webhook";
import { z } from "zod";
import { sanityConfig } from "@/sanity/lib/config";

const change = z.object({
  _id: z.string().min(1),
  _type: z.enum([
    "siteSettings",
    "service",
    "faq",
    "project",
    "post",
    "author",
    "teamMember",
    "category",
    "testimonial",
    "legalPage",
  ]),
});
function reply(status: number) {
  return new Response(null, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}
export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET?.trim();
  if (!secret || !sanityConfig()) return reply(503);
  if (!request.headers.has("sanity-webhook-signature")) return reply(401);
  let event;
  try {
    const { body, isValidSignature } = await parseBody(request, secret);
    if (isValidSignature !== true) return reply(401);
    event = change.safeParse(body);
  } catch {
    return reply(400);
  }
  if (!event.success) return reply(400);
  const { _id, _type } = event.data;
  if (
    _id.startsWith("drafts.") ||
    _id.startsWith("versions.") ||
    _type === "legalPage"
  )
    return reply(204);
  revalidateTag("sanity:published", { expire: 0 });
  revalidatePath("/");
  revalidatePath("/sitemap.xml");
  revalidatePath("/share/[...parts]", "page");
  if (["service", "faq", "siteSettings"].includes(_type)) {
    revalidatePath("/services");
    revalidatePath("/services/[slug]", "page");
  }
  if (["project", "service", "category", "testimonial"].includes(_type)) {
    revalidatePath("/portfolio");
    revalidatePath("/portfolio/[slug]", "page");
    revalidatePath("/portfolio/category/[category]", "page");
  }
  if (["post", "author", "category"].includes(_type)) {
    revalidatePath("/blog");
    revalidatePath("/blog/[slug]", "page");
    revalidatePath("/blog/archive/results");
  }
  return reply(204);
}
