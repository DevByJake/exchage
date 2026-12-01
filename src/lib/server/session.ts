import { NextResponse, type NextRequest } from "next/server";

import type { ApiErrorBody, ApiEnvelope, AuthTokens, SessionToken } from "@/store/api/api-types";
import type { BackendResult } from "./backend";
import { SESSION_COOKIE, SESSION_HINT_COOKIE, SESSION_MAX_AGE_SECONDS } from "@/lib/session-cookies";

/** BFF helpers: the refresh token only ever lives in an httpOnly cookie (MASTER.md §4c). */

const secure = process.env.NODE_ENV === "production";

/** Sets the httpOnly refresh-token cookie plus the readable, non-secret "signed in" hint. */
export function setSessionCookie(res: NextResponse, refreshToken: string) {
  const base = { secure, sameSite: "lax" as const, path: "/", maxAge: SESSION_MAX_AGE_SECONDS };
  res.cookies.set(SESSION_COOKIE, refreshToken, { ...base, httpOnly: true });
  res.cookies.set(SESSION_HINT_COOKIE, "1", { ...base, httpOnly: false });
}

export function clearSessionCookie(res: NextResponse) {
  res.cookies.set(SESSION_COOKIE, "", { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: 0 });
  res.cookies.set(SESSION_HINT_COOKIE, "", { httpOnly: false, secure, sameSite: "lax", path: "/", maxAge: 0 });
}

export function errorResponse(status: number, body: ApiErrorBody) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

/**
 * Turns a backend `{ accessToken, refreshToken }` result into a browser response:
 * the refresh token goes into the cookie, only the access token is returned.
 */
export function tokenResponse(result: BackendResult<AuthTokens>) {
  if (!result.ok) return errorResponse(result.status, result.body);

  const { accessToken, refreshToken } = result.body.data;
  const body: ApiEnvelope<SessionToken> = { success: true, message: result.body.message, data: { accessToken } };
  const res = NextResponse.json(body, { status: 200, headers: { "Cache-Control": "no-store" } });
  if (refreshToken) setSessionCookie(res, refreshToken);
  return res;
}

/** Rejects cross-site POSTs to the BFF (defence in depth on top of SameSite=Lax). */
export function isSameOrigin(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (!origin) return true; // same-origin fetches from older browsers may omit it
  try {
    return new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}

export async function readJson<T>(req: NextRequest): Promise<T | null> {
  try {
    return (await req.json()) as T;
  } catch {
    return null;
  }
}

export const FORBIDDEN: ApiErrorBody = { success: false, message: "Request not allowed." };
export const BAD_REQUEST: ApiErrorBody = { success: false, message: "Invalid request." };
