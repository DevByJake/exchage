import type { ApiEnvelope, ObjectId } from "@/store/api/api-types";
import { baseApi, unwrapEnvelope } from "@/store/api/base-api";
import { toMultipart } from "@/store/api/form-data";
import type { Profile, PublicProfile, UpdateProfileInput } from "./user-types";

/** Current user and public profiles (API_WEBSITE.md §2–3). */
export const userApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getMyProfile: build.query<Profile, void>({
      query: () => "/user/get-my-profile",
      transformResponse: unwrapEnvelope<Profile>,
      providesTags: ["Me"],
      keepUnusedDataFor: 300,
    }),

    updateProfile: build.mutation<Profile, UpdateProfileInput>({
      query: ({ profileImage, coverImage, ...fields }) => ({
        url: "/normal-user/update-profile",
        method: "PATCH",
        body: toMultipart({ profile_image: profileImage, profile_cover: coverImage }, fields),
      }),
      transformResponse: unwrapEnvelope<Profile>,
      invalidatesTags: (result) => ["Me", ...(result ? [{ type: "Profile" as const, id: result._id }] : [])],
    }),

    getPublicProfile: build.query<PublicProfile, ObjectId>({
      query: (profileId) => `/normal-user/profile/${profileId}`,
      transformResponse: unwrapEnvelope<PublicProfile>,
      providesTags: (_r, _e, profileId) => [{ type: "Profile", id: profileId }],
    }),

    deleteAccount: build.mutation<null, { password: string }>({
      query: (body) => ({ url: "/user/delete-account", method: "DELETE", body }),
      transformResponse: (r: ApiEnvelope<null>) => r.data,
    }),
  }),
});

export const {
  useGetMyProfileQuery,
  useLazyGetMyProfileQuery,
  useUpdateProfileMutation,
  useGetPublicProfileQuery,
  useDeleteAccountMutation,
} = userApi;
