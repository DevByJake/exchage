import type { MetadataRoute } from "next";

import { site } from "@/constant/site";
import siteText from "@/messages/en/site.json";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${site.name}: ${siteText.tagline}`,
    short_name: site.name,
    description: siteText.description,
    start_url: "/",
    display: "standalone",
    background_color: "#f5f5f5",
    theme_color: "#171717",
    icons: [
      { src: "/icon.svg", type: "image/svg+xml", sizes: "any" },
      { src: "/apple-icon.png", type: "image/png", sizes: "180x180" },
    ],
  };
}
