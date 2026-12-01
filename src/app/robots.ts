import type { MetadataRoute } from "next";

import { site } from "@/constant/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/backend/"] }],
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
