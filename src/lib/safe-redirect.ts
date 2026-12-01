/**
 * Only same-site relative paths are allowed as post-auth redirects, so
 * `?next=https://evil.example` or `//evil.example` can't be used for phishing.
 */
export function safeNextPath(raw: string | null | undefined, fallback = "/"): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) return fallback;
  return raw;
}

/** Reads `?next=` from the current URL (client only). */
export function nextPathFromLocation(fallback = "/"): string {
  if (typeof window === "undefined") return fallback;
  return safeNextPath(new URLSearchParams(window.location.search).get("next"), fallback);
}
