import { deliveryConfig } from "@/features/leads/config";
import { sanityConfig } from "@/sanity/lib/config";

export const dynamic = "force-dynamic";

/** Reports server health and high-level integration readiness without exposing credentials. */
export function GET() {
  const env =
    (process.env.APP_ENV || process.env.VERCEL_ENV) === "production"
      ? "production"
      : "preview";
  let cmsConnected = false;
  try {
    cmsConnected = Boolean(sanityConfig());
  } catch {
    cmsConnected = false;
  }
  let leadsReady = false;
  try {
    leadsReady = Boolean(deliveryConfig());
  } catch {
    leadsReady = false;
  }
  return Response.json(
    { ok: true, env, leadsReady, cmsConnected },
    { headers: { "Cache-Control": "no-store" } },
  );
}
