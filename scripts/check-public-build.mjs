import { randomUUID } from "node:crypto";
import { spawnSync } from "node:child_process";
import { readdir, readFile } from "node:fs/promises";
import { join, extname } from "node:path";

// Build with synthetic server settings and disconnected integrations.
const serverVariables = [
  "SANITY_API_READ_TOKEN",
  "SANITY_PUBLISHED_READ_TOKEN",
  "SANITY_REVALIDATE_SECRET",
  "TURNSTILE_SECRET_KEY",
  "RESEND_API_KEY",
  "RATE_LIMIT_STORE_TOKEN",
  "RATE_LIMIT_KEY_SECRET",
  "LEAD_FROM_EMAIL",
  "LEAD_TO_EMAIL",
  "LEAD_TEST_TO_EMAIL",
  "RATE_LIMIT_STORE_URL",
];
const env = {
  ...process.env,
  VERCEL_ENV: "production",
  NEXT_PUBLIC_SANITY_PROJECT_ID: "",
  NEXT_PUBLIC_SANITY_DATASET: "",
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: "",
};
const markers = serverVariables.map((name) => {
  const marker = randomUUID();
  env[name] = name.endsWith("_EMAIL")
    ? marker + "@example.test"
    : name.endsWith("_URL")
      ? "https://" + marker + ".invalid"
      : marker;
  return { name, marker: Buffer.from(marker) };
});
const publicControl =
  env.GOOGLE_SITE_VERIFICATION || "offline-verification-fixture";
env.GOOGLE_SITE_VERIFICATION = publicControl;
const build = spawnSync(
  process.execPath,
  ["node_modules/next/dist/bin/next", "build"],
  {
    env,
    stdio: "inherit",
  },
);
if (build.error) throw build.error;
if (build.status !== 0) process.exit(build.status ?? 1);

async function* files(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) yield* files(path);
    else if (entry.isFile()) yield path;
  }
}
const responseTypes = new Set([".html", ".rsc", ".body", ".meta", ".txt"]);
let chunks = 0,
  pages = 0,
  scanned = 0;
let foundControl = false;
for (const root of ["public", ".next/static", ".next/server/app"]) {
  for await (const path of files(root)) {
    const ext = extname(path);
    if (root === ".next/server/app" && !responseTypes.has(ext)) continue;
    const content = await readFile(path);
    for (const { name, marker } of markers) {
      if (content.includes(marker))
        throw Error("Server-only fixture for " + name + " found in " + path);
    }
    if (root === ".next/static" && ext === ".js") chunks++;
    if (root === ".next/server/app" && ext === ".html") {
      pages++;
      foundControl ||= content.includes(publicControl);
    }
    scanned++;
  }
}
if (!chunks || !pages || !foundControl)
  throw Error(
    "Missing browser chunks, prerendered HTML or public verification fixture.",
  );
console.log(
  `Checked ${scanned} public artifacts, including ${chunks} JS chunks and ${pages} HTML files, against ${markers.length} synthetic server values.`,
);
