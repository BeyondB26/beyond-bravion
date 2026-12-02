import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { parse, evaluate } from "groq-js";
import {
  SERVICE_LIST_QUERY,
  SERVICE_QUERY,
  SETTINGS_QUERY,
} from "../../src/sanity/lib/queries";
import { catalog } from "../../src/features/services/catalog";
import {
  serviceList,
  serviceRecord,
  settingsSchema,
} from "../../src/sanity/lib/content-model";
import { initialFaqs } from "../../src/features/company/home-faqs";

describe("baseline export and Content Lake query projections", () => {
  const directory = mkdtempSync(join(tmpdir(), "bb-sanity-test-"));
  let dataset: Record<string, unknown>[];
  beforeAll(() => {
    execFileSync(
      process.execPath,
      [resolve("scripts/export-sanity-baseline.mts")],
      { cwd: directory },
    );
    dataset = readFileSync(
      join(directory, ".sanity", "baseline.ndjson"),
      "utf8",
    )
      .trim()
      .split("\n")
      .map((line) => JSON.parse(line));
  });
  afterAll(() => rmSync(directory, { recursive: true, force: true }));
  async function query(source: string, params: Record<string, unknown> = {}) {
    return (await evaluate(parse(source), { dataset, params })).get();
  }
  it("round-trips all approved service content and FAQ references", async () => {
    const slugs = catalog.map((s) => s.slug);
    expect(
      serviceList(await query(SERVICE_LIST_QUERY, { slugs })).map(
        (s) => s.slug,
      ),
    ).toEqual(slugs);
    for (const source of catalog) {
      expect(
        serviceRecord(
          source.slug,
          await query(SERVICE_QUERY, { slug: source.slug }),
        ),
      ).toMatchObject(source);
    }
  });
  it("exports unique identifiers and homepage FAQs, and no legal editions", async () => {
    expect(new Set(dataset.map((d) => d._id)).size).toBe(dataset.length);
    expect(dataset.some((d) => d._type === "legalPage")).toBe(false);
    expect(settingsSchema.parse(await query(SETTINGS_QUERY))?.faqs).toEqual(
      initialFaqs,
    );
    expect(await query(SERVICE_QUERY, { slug: "not-a-service" })).toBeNull();
  });
});
