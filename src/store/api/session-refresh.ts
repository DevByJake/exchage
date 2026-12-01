import { SESSION_HINT_COOKIE } from "@/lib/session-cookies";
import type { ApiEnvelope, SessionToken } from "./api-types";

/** BFF endpoints that own the session cookie (MASTER.md §4c). */
export const AUTH_BFF_BASE = "/api/auth";

export type RefreshResult =
  | { kind: "ok"; accessToken: string }
  /** The refresh token is missing or rejected: the session is over. */
  | { kind: "expired" }
  /** Network/5xx: keep the session, try again later. */
  | { kind: "unavailable" };

let inFlight: Promise<RefreshResult> | null = null;

/**
 * Single-flight refresh: concurrent 401s (or a 401 racing the boot refresh)
 * share one request instead of stampeding the backend.
 */
export function refreshAccessToken(): Promise<RefreshResult> {
  inFlight ??= fetch(`${AUTH_BFF_BASE}/refresh`, { method: "POST", credentials: "same-origin" })
    .then(async (res): Promise<RefreshResult> => {
      if (res.ok) {
        const body = (await res.json()) as ApiEnvelope<SessionToken>;
        return { kind: "ok", accessToken: body.data.accessToken };
      }
      return res.status >= 500 ? { kind: "unavailable" } : { kind: "expired" };
    })
    .catch((): RefreshResult => ({ kind: "unavailable" }))
    .finally(() => {
      inFlight = null;
    });
  return inFlight;
}

export function hasSessionHint(): boolean {
  return typeof document !== "undefined" && document.cookie.split("; ").some((c) => c.startsWith(`${SESSION_HINT_COOKIE}=`));
}
