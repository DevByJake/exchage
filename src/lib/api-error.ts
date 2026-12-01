import type { SerializedError } from "@reduxjs/toolkit";
import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";

import type { ApiErrorBody } from "@/store/api/api-types";

/**
 * Normalises RTK Query errors into user-facing text (MASTER.md §4c). Fallback
 * texts are passed in already translated; components use `useApiErrorMessage()`
 * (hooks/use-api-error-message.ts), which wires them to `common.errors`.
 * Messages written by the backend are shown as-is (it receives `Accept-Language`).
 */
export type ApiErrorTexts = {
  offline: string;
  timeout: string;
  unavailable: string;
  rateLimited: (seconds?: number) => string;
  fallback: string;
};

type ErrorData = Partial<ApiErrorBody> & { retryAfterSeconds?: number };

export function isFetchBaseQueryError(error: unknown): error is FetchBaseQueryError {
  return typeof error === "object" && error !== null && "status" in error;
}

function isSerializedError(error: unknown): error is SerializedError {
  return typeof error === "object" && error !== null && "message" in error && !("status" in error);
}

function errorData(error: FetchBaseQueryError): ErrorData {
  return typeof error.data === "object" && error.data !== null ? (error.data as ErrorData) : {};
}

/** HTTP status of an API error, or null for network/parse/unknown errors. */
export function getApiErrorStatus(error: unknown): number | null {
  return isFetchBaseQueryError(error) && typeof error.status === "number" ? error.status : null;
}

export function getApiErrorMessage(error: unknown, texts: ApiErrorTexts, fallback: string = texts.fallback): string {
  if (isFetchBaseQueryError(error)) {
    switch (error.status) {
      case "FETCH_ERROR":
        return texts.offline;
      case "TIMEOUT_ERROR":
        return texts.timeout;
      case "PARSING_ERROR":
      case "CUSTOM_ERROR":
        return fallback;
    }
    const data = errorData(error);
    if (error.status === 429) return texts.rateLimited(data.retryAfterSeconds);
    // 503s (backend down / BFF can't reach it) are generic: always our translated text.
    if (error.status === 503) return texts.unavailable;
    if (typeof data.message === "string" && data.message.trim()) return data.message;
    return fallback;
  }
  if (isSerializedError(error) && error.message) return error.message;
  return fallback;
}

/**
 * Field errors from the backend's zod `issues` (`path: ["body", "email"]` → `{ email: "…" }`).
 * Only the first message per field is kept.
 */
export function getApiFieldErrors(error: unknown): Record<string, string> {
  if (!isFetchBaseQueryError(error)) return {};
  const issues = errorData(error).errorDetails?.issues ?? [];
  const fields: Record<string, string> = {};
  for (const issue of issues) {
    const field = issue.path.filter((p) => p !== "body" && p !== "query" && p !== "params").join(".");
    if (field && !fields[field]) fields[field] = issue.message;
  }
  return fields;
}

/** True when the backend message matches (case-insensitive), used for flows like "not verified". */
export function apiErrorMessageIncludes(error: unknown, text: string): boolean {
  if (!isFetchBaseQueryError(error)) return false;
  const message = errorData(error).message;
  return typeof message === "string" && message.toLowerCase().includes(text.toLowerCase());
}
