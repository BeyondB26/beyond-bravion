import { expect, test } from "@playwright/test";

test("built pages and handler responses enforce their header contracts", async ({
  request,
}) => {
  for (const [path, status] of [
    ["/", 200],
    ["/contact", 200],
    ["/get-a-quote", 200],
    ["/studio", 200],
    ["/analytics/frame", 200],
    ["/preview", 404],
    ["/api/draft/enable", 503],
    ["/api/inquiries/config", 200],
    ["/api/health", 200],
    ["/missing-m13-page", 404],
  ] as const) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(status);
    const headers = response.headers();
    expect(headers["x-powered-by"], path).toBeUndefined();
    expect(headers["x-content-type-options"], path).toBe("nosniff");
    expect(headers["permissions-policy"], path).toBe(
      "camera=(), microphone=(), geolocation=()",
    );
    expect(headers["strict-transport-security"], path).toBe(
      "max-age=31536000; includeSubDomains",
    );
    const privatePreview = path === "/preview" || path === "/api/draft/enable";
    const embedded = privatePreview || path === "/analytics/frame";
    expect(headers["x-frame-options"], path).toBe(
      embedded ? "SAMEORIGIN" : "DENY",
    );
    const policy = headers["content-security-policy"]
      ?.split(";")
      .map((value) => value.trim());
    expect(policy, path).toEqual(
      expect.arrayContaining([
        "base-uri 'self'",
        "object-src 'none'",
        embedded ? "frame-ancestors 'self'" : "frame-ancestors 'none'",
      ]),
    );
    if (!embedded && path !== "/studio")
      expect(policy, path).toEqual(
        expect.arrayContaining([
          "form-action 'self'",
          "frame-src 'self' https://challenges.cloudflare.com",
        ]),
      );
    expect(headers["referrer-policy"], path).toBe(
      embedded ? "no-referrer" : "strict-origin-when-cross-origin",
    );
    if (embedded || path === "/api/inquiries/config" || path === "/api/health")
      expect(headers["cache-control"], path).toContain("no-store");
    if (embedded || path === "/studio")
      expect(headers["x-robots-tag"], path).toContain("noindex");
  }
});
