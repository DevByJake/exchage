/** Shared API contract types (API_WEBSITE.md §1). */

/** Every JSON response: `{ success, message, data }`. */
export type ApiEnvelope<T> = {
  success: true;
  message: string;
  data: T;
};

export type ZodIssue = {
  path: (string | number)[];
  message: string;
};

export type ApiErrorBody = {
  success: false;
  message: string;
  errorDetails?: { issues?: ZodIssue[] } & Record<string, unknown>;
};

export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

/** Most list endpoints: `data: { meta, result }`. */
export type Paginated<T> = {
  meta: PaginationMeta;
  result: T[];
};

export type PageQuery = {
  page?: number;
  limit?: number;
  searchTerm?: string;
};

/** Minimal user shape embedded in most responses (`_id` is the **profile id**). */
export type PublicUser = {
  _id: ObjectId;
  name: string;
  profile_image?: string;
};

/** 24-char MongoDB ObjectId. */
export type ObjectId = string;
/** ISO 8601 date string. */
export type IsoDate = string;

/** Backend token pair; the refresh token never reaches the browser (MASTER.md §4c). */
export type AuthTokens = {
  accessToken: string;
  refreshToken?: string;
};

/** What our BFF returns to the browser. */
export type SessionToken = {
  accessToken: string;
};
