import type { ObjectId, Paginated } from "@/store/api/api-types";
import { baseApi, unwrapEnvelope } from "@/store/api/base-api";
import type { BondLink, BondLinkDetail, CreateBondLinkInput, MyBondLinksQuery } from "./bond-link-types";

const LIST = { type: "BondLink" as const, id: "LIST" };

/** Bond links (API_WEBSITE.md §5). Creating/canceling changes request statuses and matches too. */
export const bondLinkApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    createBondLink: build.mutation<BondLink, CreateBondLinkInput>({
      query: (body) => ({ url: "/bond-link/create", method: "POST", body }),
      transformResponse: unwrapEnvelope<BondLink>,
      invalidatesTags: (_r, _e, { requestedBonds }) => [
        LIST,
        { type: "BondRequest", id: "LIST" },
        { type: "Conversation", id: "LIST" },
        ...requestedBonds.map((id) => ({ type: "BondMatches" as const, id })),
      ],
    }),

    getMyBondLinks: build.query<Paginated<BondLink>, MyBondLinksQuery>({
      query: ({ page = 1, limit = 10, status, searchTerm }) => ({
        url: "/bond-link/my-bond-links",
        params: { page, limit, status, searchTerm: searchTerm || undefined },
      }),
      transformResponse: unwrapEnvelope<Paginated<BondLink>>,
      providesTags: (result) => [LIST, ...(result?.result ?? []).map((b) => ({ type: "BondLink" as const, id: b._id }))],
    }),

    getBondLink: build.query<BondLinkDetail, ObjectId>({
      query: (id) => `/bond-link/get-single-bond-link/${id}`,
      transformResponse: unwrapEnvelope<BondLinkDetail>,
      providesTags: (_r, _e, id) => [{ type: "BondLink", id }],
    }),

    markBondLinkComplete: build.mutation<BondLink, ObjectId>({
      query: (id) => ({ url: `/bond-link/mark-as-complete/${id}`, method: "POST" }),
      transformResponse: unwrapEnvelope<BondLink>,
      invalidatesTags: (_r, _e, id) => [{ type: "BondLink", id }, LIST],
    }),

    cancelBondLink: build.mutation<BondLink, { id: ObjectId; reason?: string }>({
      query: ({ id, reason }) => ({ url: `/bond-link/cancel/${id}`, method: "POST", body: { reason: reason || undefined } }),
      transformResponse: unwrapEnvelope<BondLink>,
      invalidatesTags: (_r, _e, { id }) => [{ type: "BondLink", id }, LIST, { type: "BondRequest", id: "LIST" }],
    }),
  }),
});

export const {
  useCreateBondLinkMutation,
  useGetMyBondLinksQuery,
  useGetBondLinkQuery,
  useMarkBondLinkCompleteMutation,
  useCancelBondLinkMutation,
} = bondLinkApi;
