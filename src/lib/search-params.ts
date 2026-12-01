/** Helpers for reading Next 16 `searchParams` (values may be string | string[] | undefined). */

export type SearchParams = Record<string, string | string[] | undefined>;

export const firstParam = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/** Positive integer page from `?page=`, default 1. */
export function pageParam(params: SearchParams): number {
  const n = Number(firstParam(params.page));
  return Number.isInteger(n) && n > 0 ? n : 1;
}

/** Returns the value only if it's one of `allowed` (prevents arbitrary filters reaching the API). */
export function enumParam<T extends string>(value: string | string[] | undefined, allowed: readonly T[]): T | undefined {
  const v = firstParam(value);
  return v && (allowed as readonly string[]).includes(v) ? (v as T) : undefined;
}
