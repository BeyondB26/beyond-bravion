import { privacy, terms } from "../src/features/legal/documents.ts";
import { phase1Blockers, releaseBlockers } from "./release-readiness.mts";

if ((process.env.APP_ENV || process.env.VERCEL_ENV) === "preview") {
  console.log("Preview build. Production acceptance checks are deferred.");
} else {
  const phase1 = process.env.RELEASE_PHASE === "1";
  const blockers = phase1
    ? phase1Blockers()
    : releaseBlockers([privacy, terms]);
  if (blockers.length) {
    console.error("Production build blocked");
    for (const issue of blockers) console.error("- " + issue);
    process.exitCode = 1;
  } else {
    console.log(
      phase1
        ? "Phase 1 production settings and lead delivery checks passed."
        : "Production settings and legal editions passed local validation.",
    );
  }
}
