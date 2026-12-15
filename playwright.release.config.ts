import { defineConfig } from "@playwright/test";

// Deliberately independent of the fixture suite and its local Next.js server.
export default defineConfig({
  testDir: "./tests/measurement",
  testMatch: "release.spec.ts",
  workers: 1,
  retries: 0,
  reporter: "list",
  use: {
    baseURL: "https://beyondbravion.com",
    browserName: "chromium",
    trace: "off",
  },
});
