import { z } from "zod";

const originSchema = z
  .url({ protocol: /^https?$/ })
  .transform((value) => new URL(value))
  .refine((url) => {
    const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    return (
      (url.protocol === "https:" || loopback) &&
      !url.username &&
      !url.password &&
      url.pathname === "/" &&
      !url.search &&
      !url.hash
    );
  });

export function parseSiteOrigin(value: string | undefined): URL | undefined {
  if (!value?.trim()) return undefined;
  const result = originSchema.safeParse(value.trim());
  if (!result.success)
    throw new Error("NEXT_PUBLIC_SITE_URL must be a valid site origin.");
  return result.data;
}
