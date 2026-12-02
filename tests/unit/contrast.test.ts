import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(
  new URL("../../src/app/tokens.css", import.meta.url),
  "utf8",
);
const colors = new Map(
  Array.from(
    css.matchAll(/--([\w-]+):\s*(#[\da-f]{6});/gi),
    ([, name, hex]) => [name, hex],
  ),
);

function luminance(token: string) {
  const value = colors.get(token);
  if (!value) throw new Error(`Missing color token: ${token}`);
  const channels = [1, 3, 5].map((start) => {
    const channel = parseInt(value.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!;
}

describe("design token contrast", () => {
  it.each([
    ["foreground", "background", 4.5],
    ["foreground", "surface", 4.5],
    ["background", "midnight", 4.5],
    ["background", "deep-purple", 4.5],
    ["muted-foreground", "background", 4.5],
    ["muted-foreground", "surface", 4.5],
    ["background", "brand-purple", 4.5],
    ["brand-purple", "surface", 4.5],
    ["danger", "background", 4.5],
    ["danger", "surface", 4.5],
    ["border", "background", 3],
    ["border", "surface", 3],
  ] as const)("%s on %s meets %s:1", (ink, paper, minimum) => {
    const a = luminance(ink);
    const b = luminance(paper);
    expect(
      (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05),
    ).toBeGreaterThanOrEqual(minimum);
  });
});
