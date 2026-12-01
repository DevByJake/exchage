import type { ApiEnvelope, ObjectId } from "@/store/api/api-types";
import { baseApi, unwrapEnvelope } from "@/store/api/base-api";
import type { AppNotification, NotificationType, NotificationsPage } from "./notification-types";

const PAGE_SIZE = 20;

/** Notifications (API_WEBSITE.md §11). The list is an infinite query ("Load more"). */
export const notificationApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getNotifications: build.infiniteQuery<NotificationsPage, { type?: NotificationType }, number>({
      infiniteQueryOptions: {
        initialPageParam: 1,
        getNextPageParam: (lastPage) => (lastPage.meta.page < lastPage.meta.totalPages ? lastPage.meta.page + 1 : undefined),
        // Required with maxPages: lets RTK re-fetch pages it dropped from the front.
        getPreviousPageParam: (firstPage) => (firstPage.meta.page > 1 ? firstPage.meta.page - 1 : undefined),
        maxPages: 20,
      },
      query: ({ queryArg, pageParam }) => ({
        url: "/notification/get-notifications",
        params: { page: pageParam, limit: PAGE_SIZE, type: queryArg.type },
      }),
      transformResponse: unwrapEnvelope<NotificationsPage>,
      providesTags: [{ type: "Notification", id: "LIST" }],
    }),

    getUnseenNotificationCount: build.query<number, void>({
      query: () => "/notification/unseen-count",
      transformResponse: (r: ApiEnvelope<{ unseenCount: number }>) => r.data.unseenCount,
      providesTags: ["UnseenCount"],
    }),

    markAllNotificationsSeen: build.mutation<{ modifiedCount: number }, void>({
      query: () => ({ url: "/notification/see-notifications", method: "PATCH" }),
      transformResponse: unwrapEnvelope<{ modifiedCount: number }>,
      invalidatesTags: [{ type: "Notification", id: "LIST" }, "UnseenCount"],
    }),

    markNotificationSeen: build.mutation<AppNotification, ObjectId>({
      query: (id) => ({ url: `/notification/see-notification/${id}`, method: "PATCH" }),
      transformResponse: unwrapEnvelope<AppNotification>,
      invalidatesTags: [{ type: "Notification", id: "LIST" }, "UnseenCount"],
    }),

    deleteNotification: build.mutation<AppNotification, ObjectId>({
      query: (id) => ({ url: `/notification/delete-notification/${id}`, method: "DELETE" }),
      transformResponse: unwrapEnvelope<AppNotification>,
      invalidatesTags: [{ type: "Notification", id: "LIST" }, "UnseenCount"],
    }),
  }),
});

export const {
  useGetNotificationsInfiniteQuery,
  useGetUnseenNotificationCountQuery,
  useMarkAllNotificationsSeenMutation,
  useMarkNotificationSeenMutation,
  useDeleteNotificationMutation,
} = notificationApi;
