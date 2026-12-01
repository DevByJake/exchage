"use client";

import { useMemo } from "react";

import { useAppSelector } from "@/store/hooks";
import { selectIsAuthenticated } from "../auth/auth-slice";
import { useGetChatListInfiniteQuery } from "../chat/chat-api";
import { useGetUnseenNotificationCountQuery } from "../notification/notification-api";

/**
 * Unread messages + unseen notifications for nav badges. Shares the cache with
 * /messages (same `{}` arg) and stays live through SocketProvider's cache updates.
 */
export function useAppBadges() {
  const signedIn = useAppSelector(selectIsAuthenticated);
  const { data: unseenNotifications = 0 } = useGetUnseenNotificationCountQuery(undefined, { skip: !signedIn });
  const { data: chats } = useGetChatListInfiniteQuery({}, { skip: !signedIn });

  const unreadMessages = useMemo(
    () => (chats?.pages ?? []).reduce((sum, page) => sum + page.data.reduce((s, c) => s + (c.unseenMsg || 0), 0), 0),
    [chats],
  );

  return { unreadMessages, unseenNotifications };
}
