import type { ObjectId, Paginated } from "@/store/api/api-types";
import { baseApi, unwrapEnvelope } from "@/store/api/base-api";
import type {
  BondRequest,
  BondRequestMatches,
  BondRequestMatchesArgs,
  CreateBondRequestInput,
  MyBondRequest,
  MyBondRequestsQuery,
  UpdateBondRequestInput,
} from "./bond-request-types";

const LIST = { type: "BondRequest" as const, id: "LIST" };

/** Bond requests & matching (API_WEBSITE.md §4). */
export const bondRequestApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    createBondRequest: build.mutation<BondRequest, CreateBondRequestInput>({
      query: (body) => ({ url: "/bond-request/create", method: "POST", body }),
      transformResponse: unwrapEnvelope<BondRequest>,
      invalidatesTags: [LIST],
    }),

    getMyBondRequests: build.query<Paginated<MyBondRequest>, MyBondRequestsQuery>({
      query: ({ page = 1, limit = 20, status }) => ({ url: "/bond-request/my", params: { page, limit, status } }),
      transformResponse: unwrapEnvelope<Paginated<MyBondRequest>>,
      providesTags: (result) => [LIST, ...(result?.result ?? []).map((r) => ({ type: "BondRequest" as const, id: r._id }))],
    }),

    updateBondRequest: build.mutation<BondRequest, { id: ObjectId; changes: UpdateBondRequestInput }>({
      query: ({ id, changes }) => ({ url: `/bond-request/${id}`, method: "PATCH", body: changes }),
      transformResponse: unwrapEnvelope<BondRequest>,
      invalidatesTags: (_r, _e, { id }) => [{ type: "BondRequest", id }, LIST, { type: "BondMatches", id }],
    }),

    pauseBondRequest: build.mutation<BondRequest, ObjectId>({
      query: (id) => ({ url: `/bond-request/${id}/pause`, method: "PATCH" }),
      transformResponse: unwrapEnvelope<BondRequest>,
      invalidatesTags: (_r, _e, id) => [{ type: "BondRequest", id }, LIST, { type: "BondMatches", id }],
    }),

    resumeBondRequest: build.mutation<BondRequest, ObjectId>({
      query: (id) => ({ url: `/bond-request/${id}/resume`, method: "PATCH" }),
      transformResponse: unwrapEnvelope<BondRequest>,
      invalidatesTags: (_r, _e, id) => [{ type: "BondRequest", id }, LIST, { type: "BondMatches", id }],
    }),

    renewBondRequest: build.mutation<BondRequest, ObjectId>({
      query: (id) => ({ url: `/bond-request/${id}/renew`, method: "PATCH" }),
      transformResponse: unwrapEnvelope<BondRequest>,
      invalidatesTags: (_r, _e, id) => [{ type: "BondRequest", id }, LIST, { type: "BondMatches", id }],
    }),

    deleteBondRequest: build.mutation<BondRequest, ObjectId>({
      query: (id) => ({ url: `/bond-request/${id}`, method: "DELETE" }),
      transformResponse: unwrapEnvelope<BondRequest>,
      invalidatesTags: [LIST],
    }),

    /** Poll with `pollingInterval` while `status` is queued/processing (MASTER.md §4c). */
    getBondRequestMatches: build.query<BondRequestMatches, BondRequestMatchesArgs>({
      query: ({ bondRequestId, page = 1, limit = 10 }) => ({
        url: `/bond-request/matches/${bondRequestId}`,
        params: { page, limit },
      }),
      transformResponse: unwrapEnvelope<BondRequestMatches>,
      providesTags: (_result, _error, { bondRequestId }) => [{ type: "BondMatches", id: bondRequestId }],
    }),
  }),
});

export const {
  useCreateBondRequestMutation,
  useGetMyBondRequestsQuery,
  useUpdateBondRequestMutation,
  usePauseBondRequestMutation,
  useResumeBondRequestMutation,
  useRenewBondRequestMutation,
  useDeleteBondRequestMutation,
  useGetBondRequestMatchesQuery,
} = bondRequestApi;
