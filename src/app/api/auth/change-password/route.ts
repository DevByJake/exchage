import type { NextRequest } from "next/server";
import { z } from "zod";

import { backendRequest, languageHeader } from "@/lib/server/backend";
import { BAD_REQUEST, FORBIDDEN, errorResponse, isSameOrigin, readJson, tokenResponse } from "@/lib/server/session";
import type { AuthTokens } from "@/store/api/api-types";

const bodySchema = z.object({
  oldPassword: z.string().min(1),
  newPassword: z.string().min(1),
  confirmNewPassword: z.string().min(1),
});

/**
 * POST /api/auth/change-password → backend /auth/change-password.
 * The backend invalidates older tokens and issues new ones; the new refresh token
 * replaces the cookie, only the new access token goes to the browser.
 */
export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return errorResponse(403, FORBIDDEN);
  const authorization = req.headers.get("authorization");
  if (!authorization) return errorResponse(401, { success: false, message: "Please log in again." });

  const parsed = bodySchema.safeParse(await readJson(req));
  if (!parsed.success) return errorResponse(400, BAD_REQUEST);

  const result = await backendRequest<AuthTokens>("/auth/change-password", {
    method: "POST",
    json: parsed.data,
    headers: { ...languageHeader(req), Authorization: authorization },
  });
  return tokenResponse(result);
}
