import type { MetadataRoute } from "next";
import { absolute, indexDeployment } from "@/lib/seo/site";
export default function robots(): MetadataRoute.Robots {
  if (!indexDeployment) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/studio",
        "/preview",
        "/design-system",
        "/analytics/",
        "/blog/archive/results",
      ],
    },
    sitemap: absolute("/sitemap.xml"),
  };
}
