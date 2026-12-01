import type { NextRequest } from "next/server";

import { backendRequest, languageHeader } from "@/lib/server/backend";
import { FORBIDDEN, clearSessionCookie, errorResponse, isSameOrigin, tokenResponse } from "@/lib/server/session";
import { SESSION_COOKIE } from "@/lib/session-cookies";
import type { AuthTokens } from "@/store/api/api-types";

const NO_SESSION = { success: false as const, message: "No active session." };

/**
 * POST /api/auth/refresh: trade the cookie's refresh token for a new access token.
 * A rejected token clears the cookie; a network/5xx failure keeps it (try again later).
 */
export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return errorResponse(403, FORBIDDEN);

  const refreshToken = req.cookies.get(SESSION_COOKIE)?.value;
  if (!refreshToken) return errorResponse(401, NO_SESSION);

  const result = await backendRequest<AuthTokens>("/auth/refresh-token", {
    headers: languageHeader(req),
    method: "POST",
    json: { refreshToken },
  });

  if (!result.ok && result.status < 500) {
    const res = errorResponse(401, { success: false, message: result.body.message });
    clearSessionCookie(res);
    return res;
  }
  return tokenResponse(result);
}
