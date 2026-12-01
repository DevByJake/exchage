import { NextResponse, type NextRequest } from "next/server";

import { FORBIDDEN, clearSessionCookie, errorResponse, isSameOrigin } from "@/lib/server/session";

/** POST /api/auth/logout: clears the session cookie. The access token dies with the page's memory. */
export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return errorResponse(403, FORBIDDEN);
  const res = NextResponse.json(
    { success: true, message: "Logged out", data: null },
    { headers: { "Cache-Control": "no-store" } },
  );
  clearSessionCookie(res);
  return res;
}
