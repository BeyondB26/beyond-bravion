import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  getService,
  getServices,
  getSettings,
} from "../../src/sanity/lib/read";
import { authorizedDraftClient } from "../../src/sanity/lib/drafts";
import { serviceRecord } from "../../src/sanity/lib/content-model";
import { sanityConfig } from "../../src/sanity/lib/config";
import { SERVICE_QUERY } from "../../src/sanity/lib/queries";

const state = vi.hoisted(() => ({
  fetch: vi.fn(),
  client: vi.fn(),
  enabled: false,
}));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  draftMode: async () => ({ isEnabled: state.enabled }),
}));
vi.mock("next-sanity", () => ({
  createClient: (options: unknown) => {
    state.client(options);
    return { fetch: state.fetch };
  },
  defineQuery: (query: string) => query,
}));
const row = {
  slug: "seo",
  title: "SEO review",
  summary: "Example summary",
  overview: "Example overview",
  cta: "Discuss SEO",
  deliverables: [{ title: "Audit", description: "Review" }],
  process: [{ title: "Inspect", description: "Check" }],
  faqs: [null, { question: "When?", answer: "After review" }],
};
beforeEach(() => {
  state.enabled = false;
  vi.stubEnv("NEXT_PUBLIC_SANITY_PROJECT_ID", "offlinefixture");
  vi.stubEnv("NEXT_PUBLIC_SANITY_DATASET", "staging");
  vi.stubEnv("SANITY_API_READ_TOKEN", "fixture-draft-token");
  vi.stubEnv("SANITY_PUBLISHED_READ_TOKEN", "fixture-published-token");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetAllMocks();
});
describe("CMS reads", () => {
  it("uses distinct cached published reads and preserves edited fields", async () => {
    state.fetch.mockResolvedValue(row);
    expect(await getService("seo")).toMatchObject({
      label: row.title,
      summary: row.summary,
      faqs: [["When?", "After review"]],
    });
    expect(state.client).toHaveBeenCalledWith(
      expect.objectContaining({
        perspective: "published",
        token: "fixture-published-token",
        useCdn: false,
      }),
    );
    expect(state.fetch).toHaveBeenCalledWith(
      SERVICE_QUERY,
      { slug: "seo" },
      expect.objectContaining({
        cache: "force-cache",
        next: { revalidate: 240, tags: ["sanity:published"] },
      }),
    );
  });
  it("treats an unpublished service and empty lists as missing without reviving baseline copy", async () => {
    state.fetch.mockResolvedValueOnce(null).mockResolvedValueOnce([]);
    expect(await getService("seo")).toBeNull();
    expect(await getServices()).toEqual([]);
  });
  it("distinguishes an upstream failure from an unpublished service", async () => {
    state.fetch.mockRejectedValue(new Error("Content Lake unavailable"));
    await expect(getService("seo")).rejects.toThrow("unavailable");
  });
  it("rejects malformed content and ignores unsupported service URLs", async () => {
    expect(() => serviceRecord("seo", { ...row, deliverables: [] })).toThrow();
    expect(await getService("unknown")).toBeNull();
    expect(state.fetch).not.toHaveBeenCalled();
  });
  it("uses the approved catalog only when no project is configured", async () => {
    vi.stubEnv("NEXT_PUBLIC_SANITY_PROJECT_ID", "");
    vi.stubEnv("NEXT_PUBLIC_SANITY_DATASET", "");
    expect(await getServices()).toHaveLength(5);
    expect(await getSettings()).toBeNull();
    expect(state.fetch).not.toHaveBeenCalled();
    vi.stubEnv("NEXT_PUBLIC_SANITY_PROJECT_ID", "offlinefixture");
    expect(() => sanityConfig()).toThrow("together");
  });
  it("requires an authenticated draft session before constructing a draft client", async () => {
    await expect(authorizedDraftClient()).rejects.toThrow();
    expect(state.client).not.toHaveBeenCalled();
    state.enabled = true;
    await authorizedDraftClient();
    expect(state.client).toHaveBeenCalledWith(
      expect.objectContaining({
        perspective: "drafts",
        token: "fixture-draft-token",
        useCdn: false,
      }),
    );
  });
});
