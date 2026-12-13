import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "@playwright/test";
import lighthouse from "lighthouse";

const [origin = "http://127.0.0.1:3100", ...paths] = process.argv.slice(2);
const routes = paths.length
  ? paths
  : [
      "/",
      "/services",
      "/services/branding",
      "/about",
      "/portfolio",
      "/blog",
      "/contact",
      "/get-a-quote",
    ];
const categories = ["performance", "accessibility", "best-practices", "seo"];
const targets = [95, 98, 95, 95];
const median = (values) => [...values].sort((a, b) => a - b)[1];
// Chromium can accept the Playwright pipe before its separate Lighthouse port is published.
async function debuggingPort(profile) {
  const deadline = Date.now() + 10000;
  do {
    try {
      const file = await readFile(join(profile, "DevToolsActivePort"), "utf8");
      const port = Number(file.split("\n")[0]);
      if (Number.isInteger(port) && port > 0) return port;
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
    await delay(50);
  } while (Date.now() < deadline);
  throw new Error("Chromium did not publish its Lighthouse port.");
}

async function sample(url) {
  const browser = await chromium.launch({
    channel: "chromium",
    ignoreDefaultArgs: ["--disable-back-forward-cache"],
    args: ["--enable-automation", "--remote-debugging-port=0"],
  });
  try {
    const session = await browser.newBrowserCDPSession();
    const { arguments: args } = await session.send(
      "Browser.getBrowserCommandLine",
    );
    const profile = args
      .find((arg) => arg.startsWith("--user-data-dir="))
      .slice("--user-data-dir=".length);
    const port = await debuggingPort(profile);
    const { lhr } = await lighthouse(url, {
      port,
      onlyCategories: categories,
      logLevel: "error",
    });
    if (lhr.runtimeError || lhr.finalDisplayedUrl !== url)
      throw Error(
        lhr.runtimeError?.message ??
          "Unexpected final URL: " + lhr.finalDisplayedUrl,
      );
    const metric = (id) => lhr.audits[id].numericValue;
    const failures = Object.values(lhr.audits)
      .filter((a) => a.scoreDisplayMode === "binary" && a.score === 0)
      .map((a) => a.id);
    return {
      scores: categories.map((id) =>
        Math.round(lhr.categories[id].score * 100),
      ),
      lcpMs: metric("largest-contentful-paint"),
      cls: metric("cumulative-layout-shift"),
      tbtMs: metric("total-blocking-time"),
      ttfbMs: lhr.audits.metrics.details.items[0].timeToFirstByte,
      serverMs: metric("server-response-time"),
      bytes: metric("total-byte-weight"),
      failures,
      consoleErrors: lhr.audits["errors-in-console"].details?.items?.map(
        (item) => item.description,
      ),
      chrome: browser.version(),
      lighthouse: lhr.lighthouseVersion,
    };
  } finally {
    await browser.close();
  }
}
let passed = true;
for (const path of routes) {
  const url = new URL(path, origin);
  if (url.origin !== new URL(origin).origin)
    throw Error("Use a route on the selected origin.");
  const runs = [];
  for (let n = 0; n < 3; n++) {
    const run = await sample(url.href);
    runs.push(run);
    console.log(JSON.stringify({ path, run: n + 1, ...run }));
  }
  const scores = categories.map((_, i) => median(runs.map((r) => r.scores[i])));
  const metrics = Object.fromEntries(
    ["lcpMs", "cls", "tbtMs", "ttfbMs", "serverMs", "bytes"].map((k) => [
      k,
      median(runs.map((r) => r[k])),
    ]),
  );
  passed &&= scores.every((v, i) => v >= targets[i]);
  console.log(
    JSON.stringify({
      path,
      median: Object.fromEntries(categories.map((c, i) => [c, scores[i]])),
      ...metrics,
    }),
  );
}
if (!passed) process.exitCode = 1;
