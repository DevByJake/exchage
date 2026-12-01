import type { MetadataRoute } from "next";

import { site } from "@/constant/site";
import { languageAlternates, localizePath, routing } from "@/i18n/routing";

/**
 * Master sitemap (MASTER.md §4b). List every real, public route; add new pages
 * here when they ship and never list routes that 404.
 */
const routes: { path: string; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]; priority: number }[] = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/signup", changeFrequency: "monthly", priority: 0.8 },
  { path: "/about", changeFrequency: "monthly", priority: 0.6 },
  { path: "/partners", changeFrequency: "monthly", priority: 0.5 },
  { path: "/contact", changeFrequency: "yearly", priority: 0.5 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.3 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/login", changeFrequency: "yearly", priority: 0.4 },
];

/** One entry per page per language, each listing all language versions (hreflang, MASTER.md §4d). */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const abs = (path: string) => `${site.url}${path === "/" ? "" : path}`;
  return routes.flatMap((r) =>
    routing.locales.map((locale) => ({
      url: abs(localizePath(r.path, locale)),
      lastModified,
      changeFrequency: r.changeFrequency,
      priority: r.priority,
      alternates: {
        languages: Object.fromEntries(Object.entries(languageAlternates(r.path)).map(([l, p]) => [l, abs(p)])),
      },
    })),
  );
}
