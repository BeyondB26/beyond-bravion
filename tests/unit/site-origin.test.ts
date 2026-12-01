import { describe, expect, it } from "vitest";
import { parseSiteOrigin } from "../../src/lib/env/site-origin";

describe("canonical site origin", () => {
  it.each([undefined, "", " "])(
    "allows a preview without a canonical domain (%s)",
    (value) => {
      expect(parseSiteOrigin(value)).toBeUndefined();
    },
  );
  it.each(["https://example.org", "http://localhost:3000"])(
    "accepts the origin %s",
    (value) => {
      expect(parseSiteOrigin(value)?.origin).toBe(value);
    },
  );
  it.each([
    "bogus",
    "ftp://example.org",
    "http://example.org",
    "https://example.org/path",
    "https://example.org/?a=1",
    "https://example.org/#part",
    "https://user:pass@example.org",
  ])("rejects a noncanonical or unsafe origin %s", (value) => {
    expect(() => parseSiteOrigin(value)).toThrow("NEXT_PUBLIC_SITE_URL");
  });
});
