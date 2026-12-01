import type { NextRequest } from "next/server";
import { z } from "zod";

import { backendRequest, languageHeader } from "@/lib/server/backend";
import { BAD_REQUEST, FORBIDDEN, errorResponse, isSameOrigin, readJson, tokenResponse } from "@/lib/server/session";
import type { AuthTokens } from "@/store/api/api-types";

const bodySchema = z.object({ email: z.string().min(1), verifyCode: z.number().int() });

/** POST /api/auth/verify-email → backend /user/verify-code (logs the user in). */
export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return errorResponse(403, FORBIDDEN);
  const parsed = bodySchema.safeParse(await readJson(req));
  if (!parsed.success) return errorResponse(400, BAD_REQUEST);

  const result = await backendRequest<AuthTokens>("/user/verify-code", { headers: languageHeader(req), method: "POST", json: parsed.data });
  return tokenResponse(result);
}
