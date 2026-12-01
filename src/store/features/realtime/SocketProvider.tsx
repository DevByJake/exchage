"use client";

import { useTranslations } from "next-intl";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Socket } from "socket.io-client";
import { toast } from "sonner";

import type { ObjectId } from "@/store/api/api-types";
import { baseApi } from "@/store/api/base-api";
import { refreshAccessToken } from "@/store/api/session-refresh";
import { useAppDispatch, useAppSelector, useAppStore } from "@/store/hooks";
import type { AppDispatch, RootState } from "@/store/store";
import { accessTokenRefreshed, selectAccessToken, selectAuthStatus, sessionEnded } from "../auth/auth-slice";
import { chatApi } from "../chat/chat-api";
import type { ChatListQuery, ChatMessage, Conversation, OutgoingMessage } from "../chat/chat-types";
import { senderIdOf } from "../chat/chat-utils";
import { notificationApi } from "../notification/notification-api";
import type { AppNotification } from "../notification/notification-types";
import { userApi } from "../user/user-api";
import { presence } from "./presence-store";

type Handler = (payload: unknown) => void;

type RealtimeApi = {
  connected: boolean;
  sendMessage: (message: OutgoingMessage) => void;
  /** Throttled to once per 2s per conversation while typing. */
  sendTyping: (conversationId: ObjectId, isTyping: boolean) => void;
  markSeen: (conversationId: ObjectId) => void;
  requestOnline: (userIds: ObjectId[]) => void;
  /** Subscribe to a dynamic event (e.g. `message-<id>`); returns an unsubscribe. */
  on: <T>(event: string, handler: (payload: T) => void) => () => void;
};

const noop = () => {};
const RealtimeContext = createContext<RealtimeApi>({
  connected: false,
  sendMessage: noop,
  sendTyping: noop,
  markSeen: noop,
  requestOnline: noop,
  on: () => noop,
});

export const useRealtime = () => useContext(RealtimeContext);

const TYPING_THROTTLE_MS = 2_000;
const AUTH_ERROR = /token|jwt|auth|unauthori[sz]ed|expired/i;

/** Toast texts in the current language, read at event time through a ref (so a language switch never reconnects). */
type RealtimeTexts = { tooFast: string; offline: string };

/** Applies server events to the RTK Query caches (one source of truth, no duplicate state). */
function registerCacheHandlers(socket: Socket, dispatch: AppDispatch, getState: () => RootState, texts: { current: RealtimeTexts }) {
  const myId = () => userApi.endpoints.getMyProfile.select()(getState()).data?._id;

  socket.on("notification", (n: AppNotification) => {
    dispatch(notificationApi.util.updateQueryData("getUnseenNotificationCount", undefined, (count) => count + 1));
    const related =
      n.type === "BOND_MATCH"
        ? [{ type: "BondMatches" as const, id: n.redirectId ?? "" }, { type: "BondRequest" as const, id: "LIST" }]
        : n.type === "BOND_REQUEST_EXPIRED"
          ? [{ type: "BondRequest" as const, id: "LIST" }]
          : n.type.startsWith("BOND_LINK")
            ? [
                { type: "BondLink" as const, id: "LIST" },
                { type: "BondLink" as const, id: n.redirectId ?? "" },
                { type: "BondRequest" as const, id: "LIST" },
                { type: "Conversation" as const, id: "LIST" },
              ]
            : n.type === "RATING"
              ? [{ type: "Rating" as const, id: "ME" }, "Me" as const]
              : [];
    dispatch(baseApi.util.invalidateTags([{ type: "Notification", id: "LIST" }, ...related]));
    toast(n.title, { description: n.message });
  });

  // Upsert the row into every unfiltered chat list that matches its type.
  socket.on("conversation", (row: Conversation) => {
    for (const entry of baseApi.util.selectInvalidatedBy(getState(), [{ type: "Conversation", id: "LIST" }])) {
      if (entry.endpointName !== "getChatList") continue;
      const arg = entry.originalArgs as ChatListQuery;
      if (arg.searchTerm || (arg.type && arg.type !== row.type)) continue;
      dispatch(
        chatApi.util.updateQueryData("getChatList", arg, (draft) => {
          for (const page of draft.pages) page.data = page.data.filter((c) => c._id !== row._id);
          draft.pages[0]?.data.unshift(row);
        }),
      );
    }
  });

  const forEachConversationCache = (conversationId: ObjectId, recipe: (messages: ChatMessage[]) => void) => {
    for (const entry of baseApi.util.selectInvalidatedBy(getState(), ["Message"])) {
      if (entry.endpointName !== "getMessages") continue;
      dispatch(
        chatApi.util.updateQueryData("getMessages", entry.originalArgs as never, (draft) => {
          if (draft.pages[0]?.conversationId !== conversationId) return;
          for (const page of draft.pages) recipe(page.result);
        }),
      );
    }
  };

  socket.on("messages-seen", ({ conversationId, seenBy }: { conversationId: ObjectId; seenBy: ObjectId }) => {
    if (seenBy === myId()) return;
    forEachConversationCache(conversationId, (messages) => {
      for (const m of messages) if (senderIdOf(m) !== seenBy) m.seen = true;
    });
  });

  socket.on("message-deleted", ({ conversationId, messageId }: { conversationId: ObjectId; messageId: ObjectId }) => {
    forEachConversationCache(conversationId, (messages) => {
      const m = messages.find((x) => x._id === messageId);
      if (m) Object.assign(m, { isDeleted: true, text: "", imageUrl: [], videoUrl: [], pdfUrl: [] });
    });
  });

  socket.on("typing", ({ conversationId, userId, isTyping }: { conversationId: ObjectId; userId: ObjectId; isTyping: boolean }) => {
    if (userId !== myId()) presence.setTyping(conversationId, userId, isTyping);
  });

  socket.on("user-status", ({ userId, online }: { userId: ObjectId; online: boolean }) => presence.setOnline(userId, online));

  socket.on("socket-error", (err: { code?: number; message?: string }) => {
    if (err.code === 429) toast(texts.current.tooFast);
    else if (err.message && err.code !== 401) toast(err.message);
  });
}

/**
 * One Socket.IO connection per signed-in tab (MASTER.md §4c Real-time).
 * `socket.io-client` is imported lazily, so guests never download it.
 */
export function SocketProvider({ children }: { children: React.ReactNode }) {
  const token = useAppSelector(selectAccessToken);
  const status = useAppSelector(selectAuthStatus);
  const dispatch = useAppDispatch();
  const store = useAppStore();
  const [connected, setConnected] = useState(false);
  const t = useTranslations("messages.realtime");
  const texts = useRef<RealtimeTexts>({ tooFast: "", offline: "" });
  useEffect(() => {
    texts.current = { tooFast: t("tooFast"), offline: t("offline") };
  }, [t]);

  const socketRef = useRef<Socket | null>(null);
  /** Dynamic listeners survive reconnects: re-attached to each new socket. */
  const handlers = useRef(new Map<string, Set<Handler>>());
  const lastTyping = useRef(new Map<ObjectId, number>());
  const url = process.env.NEXT_PUBLIC_SOCKET_URL;

  useEffect(() => {
    if (status !== "authenticated" || !token || !url) {
      if (status === "guest") presence.reset();
      return;
    }

    let cancelled = false;
    let socket: Socket | null = null;
    const typingTimes = lastTyping.current;

    void import("socket.io-client").then(({ io }) => {
      if (cancelled) return;
      socket = io(url, { auth: { token }, transports: ["websocket"], reconnectionAttempts: 10 });
      socketRef.current = socket;

      registerCacheHandlers(socket, dispatch, store.getState, texts);
      handlers.current.forEach((set, event) => set.forEach((h) => socket?.on(event, h)));

      socket.on("connect", () => setConnected(true));
      socket.on("disconnect", () => setConnected(false));
      socket.on("connect_error", async (err) => {
        if (!AUTH_ERROR.test(err.message)) return;
        const refreshed = await refreshAccessToken();
        if (refreshed.kind === "ok") dispatch(accessTokenRefreshed(refreshed.accessToken)); // effect reconnects with it
        else if (refreshed.kind === "expired") dispatch(sessionEnded());
      });
    });

    return () => {
      cancelled = true;
      socket?.removeAllListeners();
      socket?.disconnect();
      socketRef.current = null;
      typingTimes.clear();
      setConnected(false);
    };
  }, [status, token, url, dispatch, store]);

  const on = useCallback(<T,>(event: string, handler: (payload: T) => void) => {
    const h = handler as Handler;
    const set = handlers.current.get(event) ?? new Set<Handler>();
    set.add(h);
    handlers.current.set(event, set);
    socketRef.current?.on(event, h);
    return () => {
      set.delete(h);
      if (!set.size) handlers.current.delete(event);
      socketRef.current?.off(event, h);
    };
  }, []);

  const sendMessage = useCallback((message: OutgoingMessage) => {
    if (!socketRef.current?.connected) {
      toast(texts.current.offline);
      return;
    }
    socketRef.current.emit("send-message", message);
  }, []);

  const sendTyping = useCallback((conversationId: ObjectId, isTyping: boolean) => {
    const socket = socketRef.current;
    if (!socket?.connected) return;
    const now = Date.now();
    if (isTyping && now - (lastTyping.current.get(conversationId) ?? 0) < TYPING_THROTTLE_MS) return;
    lastTyping.current.set(conversationId, isTyping ? now : 0);
    socket.emit("typing", { conversationId, isTyping });
  }, []);

  const markSeen = useCallback((conversationId: ObjectId) => {
    socketRef.current?.emit("seen", { conversationId });
  }, []);

  const requestOnline = useCallback((userIds: ObjectId[]) => {
    const ids = [...new Set(userIds)].slice(0, 200);
    if (!ids.length || !socketRef.current?.connected) return;
    socketRef.current.emit("get-online-users", { userIds: ids }, (onlineIds: ObjectId[]) => presence.setManyOnline(onlineIds ?? []));
  }, []);

  const value = useMemo<RealtimeApi>(
    () => ({ connected, sendMessage, sendTyping, markSeen, requestOnline, on }),
    [connected, sendMessage, sendTyping, markSeen, requestOnline, on],
  );

  return <RealtimeContext.Provider value={value}>{children}</RealtimeContext.Provider>;
}
