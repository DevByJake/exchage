import type { NextRequest } from "next/server";
import { z } from "zod";

import { backendRequest, languageHeader } from "@/lib/server/backend";
import { BAD_REQUEST, FORBIDDEN, errorResponse, isSameOrigin, readJson, tokenResponse } from "@/lib/server/session";
import type { AuthTokens } from "@/store/api/api-types";

const bodySchema = z.object({
  email: z.string().min(1),
  password: z.string().min(1),
  confirmPassword: z.string().min(1),
});

/** POST /api/auth/reset-password → backend /auth/reset-password (logs the user in). */
export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return errorResponse(403, FORBIDDEN);
  const parsed = bodySchema.safeParse(await readJson(req));
  if (!parsed.success) return errorResponse(400, BAD_REQUEST);

  const result = await backendRequest<AuthTokens>("/auth/reset-password", { headers: languageHeader(req), method: "POST", json: parsed.data });
  return tokenResponse(result);
}
