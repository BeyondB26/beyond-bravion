import type { NextConfig } from "next";

import { sanityConfig } from "./src/sanity/lib/config";
const cms = sanityConfig();
const isProduction =
  (process.env.APP_ENV || process.env.VERCEL_ENV) === "production";
const config: NextConfig = {
  images: {
    qualities: [75, 90],
    imageSizes: [32, 48, 64, 96, 128, 256, 384, 480, 544],
    remotePatterns: cms
      ? [
          {
            protocol: "https",
            hostname: "cdn.sanity.io",
            pathname: `/images/${cms.projectId}/${cms.dataset}/*`,
            search: "",
          },
        ]
      : [],
  },
  poweredByHeader: false,
  async redirects() {
    return isProduction
      ? [
          {
            source: "/:path*",
            has: [{ type: "host", value: "www\\.beyondbravion\\.com" }],
            destination: "https://beyondbravion.com/:path*",
            permanent: true,
          },
        ]
      : [];
  },
  async headers() {
    const framing = (preview: boolean, extraDirectives = "") => [
      { key: "X-Frame-Options", value: preview ? "SAMEORIGIN" : "DENY" },
      {
        key: "Content-Security-Policy",
        value: `frame-ancestors '${preview ? "self" : "none"}'; object-src 'none'; base-uri 'self'${extraDirectives}`,
      },
    ];
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          ...(isProduction
            ? [
                {
                  key: "Strict-Transport-Security",
                  value: "max-age=31536000; includeSubDomains",
                },
              ]
            : []),
          ...framing(
            false,
            "; form-action 'self'; frame-src 'self' https://challenges.cloudflare.com",
          ),
        ],
      },
      {
        source: "/analytics/frame",
        headers: [
          ...framing(true),
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
      ...["/preview/:path*", "/api/draft/:path*"].map((source) => ({
        source,
        headers: [
          ...framing(true),
          { key: "Cache-Control", value: "private, no-store" },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      })),
      {
        source: "/studio/:path*",
        headers: [
          ...framing(false),
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
    ];
  },
};
export default config;
