import { createApi } from "@reduxjs/toolkit/query/react";

import type { ApiEnvelope } from "./api-types";
import { baseQueryWithReauth } from "./base-query";

/**
 * The single RTK Query API (MASTER.md §4c). Endpoints are added per feature
 * with `baseApi.injectEndpoints` so each feature's code is split and only
 * loaded where it's used.
 */
export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    "Me",
    "Profile",
    "BondRequest",
    "BondMatches",
    "BondLink",
    "Rating",
    "SavedBond",
    "Conversation",
    "Message",
    "ChatGroup",
    "Notification",
    "UnseenCount",
    "Content",
  ],
  keepUnusedDataFor: 60,
  refetchOnReconnect: true,
  endpoints: () => ({}),
});

/** Unwraps the `{ success, message, data }` envelope. */
export const unwrapEnvelope = <T>(response: ApiEnvelope<T>): T => response.data;
