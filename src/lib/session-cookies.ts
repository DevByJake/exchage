/**
 * Session cookie contract (MASTER.md §4c). Dependency-free: imported by the
 * BFF route handlers, `proxy.ts` and the client session bootstrap.
 */

/** httpOnly: the backend refresh token. Never readable by JavaScript. */
export const SESSION_COOKIE = "eb_session";

/** Readable, non-secret "1": lets the client skip the refresh call for guests. */
export const SESSION_HINT_COOKIE = "eb_signed_in";

/** 30 days; the backend's refresh token decides real validity. */
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;
