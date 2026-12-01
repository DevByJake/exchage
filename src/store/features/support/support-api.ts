import type { ApiEnvelope, Paginated } from "@/store/api/api-types";
import { baseApi } from "@/store/api/base-api";
import type { Banner, ContactInput, FeedbackInput, ReportInput } from "./support-types";

/** Feedback, reports, contact (API_WEBSITE.md §12) and client-side public content (§13). */
export const supportApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    createFeedback: build.mutation<unknown, FeedbackInput>({
      query: (body) => ({ url: "/feedback/create-feedback", method: "POST", body }),
      transformResponse: (r: ApiEnvelope<unknown>) => r.data,
    }),

    createReport: build.mutation<unknown, ReportInput>({
      query: (body) => ({ url: "/report/create-report", method: "POST", body }),
      transformResponse: (r: ApiEnvelope<unknown>) => r.data,
    }),

    /** Public, 5/hour per IP. Note: this endpoint has **no** `{ success, data }` envelope. */
    contactUs: build.mutation<{ message: string }, ContactInput>({
      query: (body) => ({ url: "/contact-us", method: "POST", body }),
      extraOptions: { skipReauth: true },
    }),

    getBanners: build.query<Banner[], void>({
      query: () => ({ url: "/banner/get-all-banner", params: { limit: 10 } }),
      transformResponse: (r: ApiEnvelope<Paginated<Banner>>) => r.data.result,
      providesTags: [{ type: "Content", id: "BANNERS" }],
      keepUnusedDataFor: 600,
      extraOptions: { skipReauth: true },
    }),
  }),
});

export const { useCreateFeedbackMutation, useCreateReportMutation, useContactUsMutation, useGetBannersQuery } = supportApi;
