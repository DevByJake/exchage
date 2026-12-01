import type { ObjectId, Paginated } from "@/store/api/api-types";
import { baseApi, unwrapEnvelope } from "@/store/api/base-api";
import type { SavedBond, SavedBondFilterItems, SavedBondInput, SavedBondsQuery } from "./saved-bond-types";

const LIST = { type: "SavedBond" as const, id: "LIST" };

/** Saved want/offer pairs (API_WEBSITE.md §7 "Bonds"). */
export const savedBondApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    createSavedBond: build.mutation<SavedBond, SavedBondInput>({
      query: (body) => ({ url: "/bond/create", method: "POST", body }),
      transformResponse: unwrapEnvelope<SavedBond>,
      invalidatesTags: [LIST],
    }),

    getMySavedBonds: build.query<Paginated<SavedBond>, SavedBondsQuery>({
      query: ({ page = 1, limit = 10, searchTerm, sort }) => ({
        url: "/bond/my-bonds",
        params: { page, limit, searchTerm: searchTerm || undefined, sort },
      }),
      transformResponse: unwrapEnvelope<Paginated<SavedBond>>,
      providesTags: (result) => [LIST, ...(result?.result ?? []).map((b) => ({ type: "SavedBond" as const, id: b._id }))],
    }),

    getSavedBondFilterItems: build.query<SavedBondFilterItems, void>({
      query: () => "/bond/get-filter-items",
      transformResponse: unwrapEnvelope<SavedBondFilterItems>,
      providesTags: [LIST],
    }),

    updateSavedBond: build.mutation<SavedBond, { id: ObjectId; changes: Partial<SavedBondInput> }>({
      query: ({ id, changes }) => ({ url: `/bond/update/${id}`, method: "PATCH", body: changes }),
      transformResponse: unwrapEnvelope<SavedBond>,
      invalidatesTags: (_r, _e, { id }) => [{ type: "SavedBond", id }, LIST],
    }),

    deleteSavedBond: build.mutation<SavedBond, ObjectId>({
      query: (id) => ({ url: `/bond/delete/${id}`, method: "DELETE" }),
      transformResponse: unwrapEnvelope<SavedBond>,
      invalidatesTags: [LIST],
    }),
  }),
});

export const {
  useCreateSavedBondMutation,
  useGetMySavedBondsQuery,
  useGetSavedBondFilterItemsQuery,
  useUpdateSavedBondMutation,
  useDeleteSavedBondMutation,
} = savedBondApi;
