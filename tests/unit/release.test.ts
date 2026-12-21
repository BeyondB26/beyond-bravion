import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { randomUUID } from "node:crypto";
import {
  phase1Blockers,
  releaseBlockers,
} from "../../scripts/release-readiness.mts";
import {
  privacy,
  terms,
  type LegalEdition,
} from "../../src/features/legal/documents";

vi.mock("server-only", () => ({}));
const edition: LegalEdition = {
  effectiveDate: "2026-12-15",
  sections: [{ heading: "Test", paragraphs: ["Test edition."] }],
  revisions: [],
};
const approved = [privacy, terms].map((document) => ({
  ...document,
  approvedEdition: edition,
}));
beforeEach(() => {
  for (const [name, value] of Object.entries({
    VERCEL_ENV: "production",
    NEXT_PUBLIC_SITE_URL: "https://beyondbravion.com",
    NEXT_PUBLIC_SANITY_PROJECT_ID: "offlinefixture",
    NEXT_PUBLIC_SANITY_DATASET: "example",
    SANITY_API_READ_TOKEN: randomUUID(),
    SANITY_REVALIDATE_SECRET: randomUUID(),
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: randomUUID(),
    TURNSTILE_SECRET_KEY: randomUUID(),
    LEAD_FROM_EMAIL: "agency@example.test",
    LEAD_TO_EMAIL: "recipient@example.test",
    LEAD_FORM_ORIGIN: "",
    RESEND_API_KEY: randomUUID(),
    RATE_LIMIT_STORE_URL: "https://store.example.test",
    RATE_LIMIT_STORE_TOKEN: randomUUID(),
    RATE_LIMIT_KEY_SECRET: randomUUID(),
    NEXT_PUBLIC_GA_ID: "",
    ANALYTICS_CONSENT_MODE: "",
    GOOGLE_SITE_VERIFICATION: "",
  }))
    vi.stubEnv(name, value);
});
afterEach(() => vi.unstubAllEnvs());
it("accepts complete settings with optional analytics off or configured together", () => {
  expect(releaseBlockers(approved)).toEqual([]);
  vi.stubEnv("NEXT_PUBLIC_GA_ID", "G-EXAMPLE");
  expect(releaseBlockers(approved)).toHaveLength(1);
  vi.stubEnv("ANALYTICS_CONSENT_MODE", "opt-in");
  expect(releaseBlockers(approved)).toEqual([]);
});
it("allows Phase 1 launch checks with lead delivery ready and CMS deferred", () => {
  vi.stubEnv("NEXT_PUBLIC_SANITY_PROJECT_ID", "");
  vi.stubEnv("NEXT_PUBLIC_SANITY_DATASET", "");
  vi.stubEnv("SANITY_API_READ_TOKEN", "");
  vi.stubEnv("SANITY_REVALIDATE_SECRET", "");
  expect(phase1Blockers()).toEqual([]);
  vi.stubEnv("RESEND_API_KEY", "");
  expect(phase1Blockers()).toHaveLength(1);
});
it("requires an edition with readable text and a calendar date for both documents", () => {
  const invalid = { ...edition, effectiveDate: "2026-02-30" };
  expect(
    releaseBlockers([
      { ...privacy, approvedEdition: null },
      { ...terms, approvedEdition: invalid },
    ]),
  ).toHaveLength(2);
  expect(
    releaseBlockers([
      {
        ...privacy,
        approvedEdition: {
          ...edition,
          sections: [{ heading: "Title", paragraphs: [" "] }],
        },
      },
    ]),
  ).toHaveLength(1);
});
it("reports independent blockers without logging supplied values", () => {
  const privateValue = randomUUID();
  vi.stubEnv("SANITY_REVALIDATE_SECRET", " ");
  vi.stubEnv("NEXT_PUBLIC_SANITY_DATASET", "");
  vi.stubEnv("LEAD_TO_EMAIL", privateValue);
  vi.stubEnv("LEAD_TEST_TO_EMAIL", "preview@example.test");
  vi.stubEnv("GOOGLE_SITE_VERIFICATION", "offline-verification-fixture");
  const issues = releaseBlockers(approved);
  expect(issues).toHaveLength(4);
  expect(issues.join(" ")).not.toContain(privateValue);
});
it("blocks a preview inquiry origin in production", () => {
  vi.stubEnv("LEAD_FORM_ORIGIN", "https://preview.example.test");
  expect(releaseBlockers(approved)).toEqual([
    expect.stringContaining("canonical origin"),
  ]);
});
