import { randomUUID } from "node:crypto";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { contracts } from "../../src/features/leads/schema";
import { deliveryConfig } from "../../src/features/leads/config";
import {
  throttle,
  deliver,
  makeMail,
} from "../../src/features/leads/providers";
import { POST as contact } from "../../src/app/api/contact/route";
import { POST as quote } from "../../src/app/api/quote/route";
import { GET as publicConfig } from "../../src/app/api/inquiries/config/route";
vi.mock("server-only", () => ({}));
const base = "https://studio.example",
  lead = {
    name: "Sample visitor",
    email: "visitor@example.test",
    description: "A brief with & and <angle brackets>.",
    turnstileToken: "sample-challenge",
    submissionId: randomUUID(),
  };
function request(body: unknown = lead, headers: Record<string, string> = {}) {
  return new Request(base + "/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: base, ...headers },
    body: JSON.stringify(body),
  });
}
const network = vi.fn<typeof fetch>();
beforeEach(() => {
  for (const [name, value] of Object.entries({
    VERCEL_ENV: "preview",
    VERCEL: "1",
    LEAD_FORM_ORIGIN: base,
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: "public-fixture",
    TURNSTILE_SECRET_KEY: "challenge-fixture",
    RESEND_API_KEY: "mail-fixture",
    LEAD_FROM_EMAIL: "studio@example.test",
    LEAD_TO_EMAIL: "live@example.test",
    LEAD_TEST_TO_EMAIL: "test@example.test",
    RATE_LIMIT_STORE_URL: "https://store.example.test",
    RATE_LIMIT_STORE_TOKEN: "store-fixture",
    RATE_LIMIT_KEY_SECRET: randomUUID(),
  }))
    vi.stubEnv(name, value);
  network.mockReset();
  vi.stubGlobal("fetch", network);
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
const ok = (body: unknown) => Promise.resolve(Response.json(body));
const pass = { success: true, action: "contact", hostname: "studio.example" };
function queue(...data: unknown[]) {
  for (const body of data) network.mockImplementationOnce(() => ok(body));
}
it("makes staging use its own mailbox and exposes only the public site key", async () => {
  expect(deliveryConfig()?.to).toBe("test@example.test");
  expect(await publicConfig().json()).toEqual({ siteKey: "public-fixture" });
  vi.stubEnv("LEAD_TEST_TO_EMAIL", "");
  expect((await contact(request())).status).toBe(503);
  expect(await publicConfig().json()).toEqual({ siteKey: null });
  expect(network).not.toHaveBeenCalled();
  vi.stubEnv("VERCEL_ENV", "production");
  expect(deliveryConfig()?.to).toBe("live@example.test");
});
it("validates quote options, service choices, lengths and plain text", () => {
  const valid = {
    ...lead,
    budget: "not-decided",
    timeline: "flexible",
    service: ["branding", "seo"],
  };
  expect(contracts.quote.safeParse(valid).success).toBe(true);
  for (const change of [
    { service: [] },
    { service: ["other"] },
    { service: ["seo", "seo"] },
    { budget: "unknown" },
    { timeline: "" },
    { website: "file:///example" },
    { phone: "abc" },
    { name: "x\ny" },
    { description: "x".repeat(2001) },
    { email: "invalid" },
  ])
    expect(contracts.quote.safeParse({ ...valid, ...change }).success).toBe(
      false,
    );
});
it("rejects wrong origin, format and size before a send", async () => {
  expect(
    (await contact(request(lead, { Origin: "https://other.example" }))).status,
  ).toBe(403);
  expect(
    (await contact(request(lead, { "Content-Type": "text/plain" }))).status,
  ).toBe(415);
  expect(
    (await contact(request(lead, { "Content-Length": "16385" }))).status,
  ).toBe(413);
  expect(network).not.toHaveBeenCalled();
  queue({ result: 0 });
  expect((await contact(request({ text: "😀".repeat(5000) }))).status).toBe(
    413,
  );
  expect(network).toHaveBeenCalledTimes(1);
});
it("returns field errors before verification and throttle details without echoing inputs", async () => {
  queue({ result: 0 }, { result: 117 });
  const invalid = await quote(request(lead));
  expect(invalid.status).toBe(400);
  expect((await invalid.json()).fieldErrors.service).toBeTruthy();
  const limited = await contact(request());
  expect(limited.status).toBe(429);
  expect(limited.headers.get("Retry-After")).toBe("117");
  expect(limited.headers.get("Cache-Control")).toBe("no-store");
  expect(network).toHaveBeenCalledTimes(2);
});
it.each([
  { success: false, "error-codes": ["timeout-or-duplicate"] },
  { ...pass, action: "quote" },
  { ...pass, hostname: "other.example" },
])("checks token validity, action and hostname", async (verdict) => {
  queue({ result: 0 }, verdict);
  expect((await contact(request())).status).toBe(403);
  expect(network).toHaveBeenCalledTimes(2);
});
it("sends escaped mail with stable idempotency, safe Reply-To and a test recipient", async () => {
  queue({ result: 0 }, pass, { result: 1 }, { id: "accepted" }, { result: 1 });
  const response = await contact(
    request(lead, { "x-vercel-forwarded-for": "192.0.2.1" }),
  );
  expect(response.status).toBe(201);
  expect(await response.json()).toMatchObject({
    ok: true,
    requestId: lead.submissionId,
  });
  const [url, init] = network.mock.calls[3]!;
  expect(url).toBe("https://api.resend.com/emails");
  expect(init?.headers).toMatchObject({
    "Idempotency-Key": "contact/" + lead.submissionId,
  });
  const message = JSON.parse(String(init?.body));
  expect(message).toMatchObject({
    to: ["test@example.test"],
    reply_to: lead.email,
    text: expect.stringContaining(lead.submissionId),
    html: expect.stringContaining("&lt;angle brackets&gt;"),
  });
  for (const idx of [0, 2, 4]) {
    const stored = String(network.mock.calls[idx]?.[1]?.body);
    for (const secret of [
      lead.email,
      lead.description,
      lead.turnstileToken,
      "192.0.2.1",
    ])
      expect(stored).not.toContain(secret);
  }
  expect(JSON.stringify(vi.mocked(console.info).mock.calls)).not.toContain(
    lead.email,
  );
});
it.each([
  [0, 503],
  [-1, 400],
  [2, 201],
])("respects the atomic reservation outcome %s", async (state, status) => {
  queue({ result: 0 }, pass, { result: state });
  expect((await contact(request())).status).toBe(status);
  expect(network).toHaveBeenCalledTimes(3);
});
it("fails closed on store, verification or mail outages and preserves the provider retry key", async () => {
  network.mockRejectedValueOnce(new Error("offline"));
  expect((await contact(request())).status).toBe(503);
  queue({ result: 0 }, { success: false, "error-codes": ["internal-error"] });
  expect((await contact(request())).status).toBe(503);
  queue({ result: 0 }, pass, { result: 1 });
  network.mockRejectedValueOnce(new Error("receipt unknown"));
  expect((await contact(request())).status).toBe(503);
  queue({ result: 0 }, pass, { result: 1 }, { id: "receipt" }, { result: 1 });
  expect(
    (await contact(request({ ...lead, turnstileToken: "fresh" }))).status,
  ).toBe(201);
  const mail = network.mock.calls.filter(
    ([url]) => url === "https://api.resend.com/emails",
  );
  expect(mail).toHaveLength(2);
  expect(mail[0]?.[1]?.headers).toEqual(mail[1]?.[1]?.headers);
  expect(mail[0]?.[1]?.body).toBe(mail[1]?.[1]?.body);
});
it.each(["configuration", "throttle", "verification", "delivery"] as const)(
  "emits an operator signal with an allowlisted shape for %s outages",
  async (stage) => {
    if (stage === "configuration") vi.stubEnv("LEAD_TEST_TO_EMAIL", "");
    if (stage === "verification") queue({ result: 0 });
    if (stage === "delivery") queue({ result: 0 }, pass, { result: 1 });
    network.mockRejectedValueOnce(new Error(lead.description));
    const response = await contact(request());
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({
      ok: false,
      code: "TEMPORARY_FAILURE",
    });
    expect(vi.mocked(console.error).mock.calls).toEqual([
      [
        "inquiry",
        {
          kind: "contact",
          requestId: expect.stringMatching(/^[a-f0-9-]{36}$/),
          outcome: "TEMPORARY_FAILURE",
          stage,
        },
      ],
    ]);
  },
);
it("keeps a concurrent delivery reservation out of the outage signal", async () => {
  queue({ result: 0 }, pass, { result: 0 });
  const response = await contact(request());
  expect(response.status).toBe(503);
  expect(response.headers.get("Retry-After")).toBe("30");
  expect(console.error).not.toHaveBeenCalled();
});
it("includes multiple services, budget and timeline in quote mail", () => {
  const mail = makeMail(deliveryConfig()!, "quote", {
    ...lead,
    service: ["seo", "branding"],
    budget: "not-decided",
    timeline: "flexible",
  });
  for (const field of ["Branding, SEO", "Not decided", "Flexible"])
    expect(mail.text).toContain(field);
});

describe.skipIf(!process.env.M10_TEST_REDIS_SOCKET)(
  "atomic behavior against disposable Redis",
  () => {
    const cli = promisify(execFile);
    function serveRedis() {
      let sends = 0;
      network.mockImplementation(async (url, init) => {
        if (url === "https://api.resend.com/emails") {
          sends++;
          return Response.json({ id: "ok" });
        }
        const command = JSON.parse(String(init?.body)).map(String);
        const { stdout } = await cli("redis-cli", [
          "-s",
          process.env.M10_TEST_REDIS_SOCKET!,
          "--raw",
          ...command,
        ]);
        return Response.json({ result: Number(stdout.trim()) });
      });
      return () => sends;
    }
    it("allows five of twelve simultaneous attempts across the shared window", async () => {
      serveRedis();
      const config = deliveryConfig()!;
      const results = await Promise.all(
        Array.from({ length: 12 }, () =>
          throttle(config, "shared-test-address"),
        ),
      );
      expect(results.filter((v) => v === 0)).toHaveLength(5);
      expect(results.filter((v) => v > 0 && v <= 900)).toHaveLength(7);
    });
    it("delivers concurrent identical submissions once and rejects reuse with changed content", async () => {
      const sends = serveRedis(),
        config = deliveryConfig()!,
        item = { ...lead, submissionId: randomUUID() };
      await Promise.all(
        Array.from({ length: 8 }, () =>
          deliver(config, "contact", item, randomUUID()),
        ),
      );
      expect(await deliver(config, "contact", item, randomUUID())).toBe(
        "accepted",
      );
      expect(
        await deliver(
          config,
          "contact",
          { ...item, description: "Changed" },
          randomUUID(),
        ),
      ).toBe("changed");
      expect(sends()).toBe(1);
    });
  },
);
