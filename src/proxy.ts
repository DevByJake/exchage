import createIntlMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";

import { localizePath, routing, type Locale } from "@/i18n/routing";
import { SESSION_COOKIE } from "@/lib/session-cookies";

/** Signed-in users don't need these (MASTER.md §4c). */
const GUEST_ONLY = ["/login", "/signup", "/forgot-password", "/verify-email"];

/** The signed-in app (MASTER.md §5c). */
const APP_PREFIXES = ["/dashboard", "/requests", "/bonds", "/messages", "/notifications", "/profile", "/users", "/saved", "/settings"];

const isApp = (path: string) => APP_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`));

const intl = createIntlMiddleware(routing);

/** "/bn/dashboard" → { locale: "bn", path: "/dashboard" }; unprefixed paths have no explicit locale. */
function splitLocale(pathname: string): { locale: Locale | null; path: string } {
  const [, first, ...rest] = pathname.split("/");
  if ((routing.locales as readonly string[]).includes(first)) {
    return { locale: first as Locale, path: `/${rest.join("/")}`.replace(/\/$/, "") || "/" };
  }
  return { locale: null, path: pathname };
}

/**
 * Next 16 proxy: auth redirects by session-cookie presence, then next-intl
 * (locale detection, prefixing, `NEXT_LOCALE` cookie). Redirects keep the
 * language: an explicit prefix wins, else the saved cookie, else the default.
 * A stale session cookie is cleared by /api/auth/refresh, and the app shell
 * then sends the user to login, so a bad cookie can't trap anyone.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const { locale: explicit, path } = splitLocale(pathname);
  const saved = request.cookies.get("NEXT_LOCALE")?.value;
  const locale: Locale = explicit ?? ((routing.locales as readonly string[]).includes(saved ?? "") ? (saved as Locale) : routing.defaultLocale);
  const signedIn = request.cookies.has(SESSION_COOKIE);

  if (signedIn && GUEST_ONLY.includes(path)) {
    return NextResponse.redirect(new URL(localizePath("/dashboard", locale), request.url));
  }
  if (!signedIn && isApp(path)) {
    const login = new URL(localizePath("/login", locale), request.url);
    login.searchParams.set("next", `${path}${search}`);
    return NextResponse.redirect(login);
  }
  return intl(request);
}

export const config = {
  // Everything except API routes, the backend rewrite, Next internals and files with an extension.
  matcher: ["/((?!api|backend|_next|_vercel|.*\\..*).*)"],
};
