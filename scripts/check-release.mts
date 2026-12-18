import { privacy, terms } from "../src/features/legal/documents.ts";
import { releaseBlockers } from "./release-readiness.mts";

if ((process.env.APP_ENV || process.env.VERCEL_ENV) === "preview") {
  console.log("Preview build. Production acceptance checks are deferred.");
} else {
  const blockers = releaseBlockers([privacy, terms]);
  if (blockers.length) {
    console.error("Production build blocked");
    for (const issue of blockers) console.error("- " + issue);
    process.exitCode = 1;
  } else {
    console.log(
      "Production settings and legal editions passed local validation.",
    );
  }
}
