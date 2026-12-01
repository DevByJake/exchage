import type { ObjectId, PageQuery } from "@/store/api/api-types";
import { baseApi, unwrapEnvelope } from "@/store/api/base-api";
import type { AddRatingInput, Rating, RatingsPage } from "./rating-types";

/** Ratings (API_WEBSITE.md §6). */
export const ratingApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    addRating: build.mutation<Rating, AddRatingInput>({
      query: (body) => ({ url: "/bond-rating/add-rating", method: "POST", body }),
      transformResponse: unwrapEnvelope<Rating>,
      invalidatesTags: (_r, _e, { bondLink, userId }) => [
        { type: "BondLink", id: bondLink },
        { type: "Rating", id: userId },
        { type: "Profile", id: userId },
      ],
    }),

    getMyRatings: build.query<RatingsPage, PageQuery>({
      query: ({ page = 1, limit = 10 }) => ({ url: "/bond-rating/my-ratings", params: { page, limit } }),
      transformResponse: unwrapEnvelope<RatingsPage>,
      providesTags: [{ type: "Rating", id: "ME" }],
    }),

    getUserRatings: build.query<RatingsPage, PageQuery & { userId: ObjectId }>({
      query: ({ userId, page = 1, limit = 10 }) => ({ url: `/bond-rating/user/${userId}`, params: { page, limit } }),
      transformResponse: unwrapEnvelope<RatingsPage>,
      providesTags: (_r, _e, { userId }) => [{ type: "Rating", id: userId }],
    }),
  }),
});

export const { useAddRatingMutation, useGetMyRatingsQuery, useGetUserRatingsQuery } = ratingApi;
