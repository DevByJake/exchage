import type { Locale } from "./routing";

/**
 * Message namespaces (one JSON file per namespace per locale in `src/messages/<locale>/`).
 * Add a namespace here and create the file in every locale.
 */
export const NAMESPACES = [
  "common",
  "site",
  "layout",
  "home",
  "marketplace",
  "content",
  "contact",
  "auth",
  "onboarding",
  "app",
  "dashboard",
  "requests",
  "bonds",
  "notifications",
  "messages",
  "profile",
  "saved",
  "settings",
] as const;

export type Namespace = (typeof NAMESPACES)[number];

export async function loadMessages(locale: Locale) {
  const entries = await Promise.all(
    NAMESPACES.map(async (ns) => [ns, (await import(`../messages/${locale}/${ns}.json`)).default] as const),
  );
  return Object.fromEntries(entries) as Record<Namespace, Record<string, unknown>>;
}
