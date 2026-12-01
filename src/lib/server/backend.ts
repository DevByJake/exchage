import type { ApiEnvelope, ApiErrorBody } from "@/store/api/api-types";
import { getServerEnv } from "./env";

/** Server-side backend calls (route handlers, Server Components). Never import from client code. */

export type BackendResult<T> =
  | { ok: true; status: number; body: ApiEnvelope<T> }
  | { ok: false; status: number; body: ApiErrorBody };

type BackendRequestInit = Omit<RequestInit, "body"> & {
  /** JSON body; serialised automatically. */
  json?: unknown;
  timeoutMs?: number;
  /** ISR revalidation in seconds for cacheable GETs (Server Components). */
  revalidate?: number;
};

const UNREACHABLE: ApiErrorBody = {
  success: false,
  message: "We can't reach the server right now. Please try again in a moment.",
};

/** Forwards the page language (sent by the client as Accept-Language) so the backend can localize its messages (MASTER.md §4d). */
export function languageHeader(req: Request): Record<string, string> {
  const lang = req.headers.get("accept-language");
  return lang ? { "accept-language": lang } : {};
}

/** Drops fields we never forward to the browser (e.g. the backend's `stack`). */
function sanitizeError(body: unknown, status: number): ApiErrorBody {
  const b = (body ?? {}) as Partial<ApiErrorBody>;
  return {
    success: false,
    message: typeof b.message === "string" && b.message ? b.message : `Request failed (${status})`,
    ...(b.errorDetails ? { errorDetails: b.errorDetails } : {}),
  };
}

export async function backendRequest<T>(path: string, init: BackendRequestInit = {}): Promise<BackendResult<T>> {
  const { json, timeoutMs = 15_000, revalidate, headers, ...rest } = init;
  const url = `${getServerEnv().BACKEND_API_URL}${path}`;

  let res: Response;
  try {
    res = await fetch(url, {
      ...rest,
      headers: {
        Accept: "application/json",
        ...(json !== undefined ? { "Content-Type": "application/json" } : {}),
        ...headers,
      },
      body: json !== undefined ? JSON.stringify(json) : undefined,
      signal: AbortSignal.timeout(timeoutMs),
      ...(revalidate !== undefined ? { next: { revalidate } } : { cache: "no-store" }),
    });
  } catch {
    return { ok: false, status: 503, body: UNREACHABLE };
  }

  let body: unknown = null;
  try {
    body = await res.json();
  } catch {
    // Non-JSON body (e.g. a proxy error page).
  }

  if (res.ok && body && (body as { success?: boolean }).success !== false) {
    return { ok: true, status: res.status, body: body as ApiEnvelope<T> };
  }
  return { ok: false, status: res.ok ? 500 : res.status, body: sanitizeError(body, res.status) };
}
