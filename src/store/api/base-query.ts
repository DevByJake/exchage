import {
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query";

import { accessTokenRefreshed, sessionEnded } from "../features/auth/auth-slice";
import { AUTH_BFF_BASE, refreshAccessToken } from "./session-refresh";

/** Same-origin rewrite to the backend (next.config.ts). */
export const BACKEND_PROXY_BASE = "/backend";
const REQUEST_TIMEOUT_MS = 20_000;

/** Narrow view of the store so this module doesn't import the store (no cycle). */
type StateWithAuth = { auth: { accessToken: string | null } };

export type BaseQueryExtraOptions = {
  /** Don't try a token refresh on 401 (public/auth endpoints). */
  skipReauth?: boolean;
};

const backendQuery = fetchBaseQuery({
  baseUrl: BACKEND_PROXY_BASE,
  timeout: REQUEST_TIMEOUT_MS,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as StateWithAuth).auth.accessToken;
    if (token && !headers.has("authorization")) headers.set("authorization", `Bearer ${token}`);
    headers.set("accept", "application/json");
    // The page language (MASTER.md §4d), so the backend can localize its own messages.
    if (typeof document !== "undefined" && document.documentElement.lang) headers.set("accept-language", document.documentElement.lang);
    return headers;
  },
});

/** Our own BFF (session cookie owners) lives at the site root, not under /backend. */
const bffQuery = fetchBaseQuery({
  baseUrl: "",
  timeout: REQUEST_TIMEOUT_MS,
  credentials: "same-origin",
  // e.g. change-password needs the current access token
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as StateWithAuth).auth.accessToken;
    if (token && !headers.has("authorization")) headers.set("authorization", `Bearer ${token}`);
    if (typeof document !== "undefined" && document.documentElement.lang) headers.set("accept-language", document.documentElement.lang);
    return headers;
  },
});

const urlOf = (args: string | FetchArgs) => (typeof args === "string" ? args : args.url);

/** Surfaces `Retry-After` (seconds) on 429s, which RTK Query errors don't carry by default. */
function withRetryAfter<R extends { error?: FetchBaseQueryError; meta?: { response?: Response } }>(result: R): R {
  if (result.error?.status !== 429) return result;
  const retryAfter = Number(result.meta?.response?.headers.get("retry-after"));
  if (!Number.isFinite(retryAfter)) return result;
  const data = typeof result.error.data === "object" && result.error.data ? result.error.data : {};
  return { ...result, error: { ...result.error, data: { ...data, retryAfterSeconds: retryAfter } } };
}

/**
 * Base query for every endpoint (MASTER.md §4c):
 * - routes `/api/auth/*` to the BFF, everything else to `/backend`;
 * - adds the bearer token;
 * - on 401, refreshes once (single-flight) and retries, or ends the session.
 */
export const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError,
  BaseQueryExtraOptions
> = async (args, api, extraOptions) => {
  const query = urlOf(args).startsWith(AUTH_BFF_BASE) ? bffQuery : backendQuery;
  let result = await query(args, api, extraOptions);

  if (result.error?.status === 401 && !extraOptions?.skipReauth) {
    const refreshed = await refreshAccessToken();
    if (refreshed.kind === "ok") {
      api.dispatch(accessTokenRefreshed(refreshed.accessToken));
      result = await query(args, api, extraOptions);
    } else if (refreshed.kind === "expired") {
      api.dispatch(sessionEnded());
    }
  }

  return withRetryAfter(result);
};
