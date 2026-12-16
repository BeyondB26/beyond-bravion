import "server-only";
import { z } from "zod";
import { parseSiteOrigin } from "../../lib/env/site-origin.ts";
const configSchema = z.object({
  siteKey: z.string().trim().min(1),
  turnstile: z.string().trim().min(1),
  resend: z.string().trim().min(1),
  from: z.email(),
  to: z.email(),
  store: z.url({ protocol: /^https$/ }),
  storeToken: z.string().trim().min(1),
  key: z.string().trim().min(32),
});
export function deliveryConfig() {
  const result = configSchema.safeParse({
    siteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
    turnstile: process.env.TURNSTILE_SECRET_KEY,
    resend: process.env.RESEND_API_KEY,
    from: process.env.LEAD_FROM_EMAIL,
    to:
      process.env.VERCEL_ENV === "production"
        ? process.env.LEAD_TO_EMAIL
        : process.env.LEAD_TEST_TO_EMAIL,
    store: process.env.RATE_LIMIT_STORE_URL,
    storeToken: process.env.RATE_LIMIT_STORE_TOKEN,
    key: process.env.RATE_LIMIT_KEY_SECRET,
  });
  const origin = parseSiteOrigin(
    process.env.LEAD_FORM_ORIGIN ||
      (process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL
        ? "https://" + process.env.VERCEL_URL
        : process.env.NEXT_PUBLIC_SITE_URL),
  );
  return result.success && origin ? { ...result.data, origin } : null;
}
export type DeliveryConfig = NonNullable<ReturnType<typeof deliveryConfig>>;
