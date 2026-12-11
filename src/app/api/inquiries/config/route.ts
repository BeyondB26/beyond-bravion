import { deliveryConfig } from "@/features/leads/config";
export const dynamic = "force-dynamic";
export function GET() {
  let siteKey: string | null = null;
  try {
    siteKey = deliveryConfig()?.siteKey ?? null;
  } catch {
    /* Incomplete settings keep sending unavailable. */
  }
  return Response.json(
    { siteKey },
    { headers: { "Cache-Control": "no-store" } },
  );
}
