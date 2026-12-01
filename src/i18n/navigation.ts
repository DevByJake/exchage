import { createNavigation } from "next-intl/navigation";

import { routing } from "./routing";

/**
 * Locale-aware Link / router / redirect. Use these instead of `next/link` and
 * `next/navigation` (except `useSearchParams`, `notFound`), so links keep the
 * current language (MASTER.md §4d).
 */
export const { Link, redirect, usePathname, useRouter, getPathname, permanentRedirect } = createNavigation(routing);
