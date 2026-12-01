import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

/** i18n (MASTER.md §4d): loads `src/i18n/request.ts`. */
const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

/** Server-only backend origin (MASTER.md §4c). Validated at runtime in `lib/server/env.ts`. */
const backendUrl = (process.env.BACKEND_API_URL ?? "").replace(/\/$/, "");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    unoptimized: true,
  },
  /** Same-origin proxy: the browser calls /backend/*, Next forwards it to the API (no CORS, URL stays server-side). */
  async rewrites() {
    if (!backendUrl) return [];
    return [{ source: "/backend/:path*", destination: `${backendUrl}/:path*` }];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default withNextIntl(nextConfig);
