import { z } from "zod";
import { deliveryConfig } from "../src/features/leads/config.ts";
import type { LegalDocument } from "../src/features/legal/documents.ts";
import { sanityConfig } from "../src/sanity/lib/config.ts";

const origin = "https://beyondbravion.com";
const requiredText = z.string().trim().min(1);
const edition = z.object({
  effectiveDate: z.iso.date(),
  sections: z
    .array(
      z.object({
        heading: requiredText,
        paragraphs: z.array(requiredText).min(1),
      }),
    )
    .min(1),
  revisions: z.array(z.object({ date: z.iso.date(), summary: requiredText })),
});

function environmentBlockers() {
  const issues: string[] = [];
  if ((process.env.APP_ENV || process.env.VERCEL_ENV) !== "production")
    issues.push("Run with APP_ENV=production to check production settings.");
  if (process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "") !== origin)
    issues.push("Set NEXT_PUBLIC_SITE_URL to " + origin + ".");
  return issues;
}

function leadAndAnalyticsBlockers() {
  const issues: string[] = [];
  try {
    const config = deliveryConfig();
    if (!config)
      issues.push(
        "Configure Turnstile, the verified sender, production recipient, Resend and shared rate limiting.",
      );
    else if (config.origin.origin !== origin)
      issues.push(
        "Use the approved canonical origin for production inquiries.",
      );
  } catch {
    issues.push("Correct the site and inquiry origins.");
  }
  const analytics = process.env.NEXT_PUBLIC_GA_ID?.trim();
  const consent = process.env.ANALYTICS_CONSENT_MODE;
  if (
    (analytics || consent) &&
    (consent !== "opt-in" || !/^G-[A-Z0-9]+$/.test(analytics ?? ""))
  )
    issues.push(
      "Configure the approved opt-in mode and GA4 ID together or leave analytics disabled.",
    );
  if (
    analytics === "G-TESTM11000" ||
    process.env.GOOGLE_SITE_VERIFICATION === "offline-verification-fixture"
  )
    issues.push("Remove the offline measurement fixtures.");
  return issues;
}

export function phase1Blockers() {
  return [...environmentBlockers(), ...leadAndAnalyticsBlockers()];
}

export function releaseBlockers(documents: readonly LegalDocument[]) {
  const issues: string[] = [...environmentBlockers()];
  for (const document of documents) {
    if (!edition.safeParse(document.approvedEdition).success)
      issues.push(
        document.label + " requires approved text and a valid effective date.",
      );
  }
  try {
    if (!sanityConfig())
      issues.push("Configure the production Sanity project and dataset.");
  } catch {
    issues.push("Correct the Sanity project ID and dataset.");
  }
  for (const key of ["SANITY_API_READ_TOKEN", "SANITY_REVALIDATE_SECRET"]) {
    if (!process.env[key]?.trim())
      issues.push("Set " + key + " for production.");
  }
  return [...issues, ...leadAndAnalyticsBlockers()];
}
