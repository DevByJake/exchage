"use client";

import { ArrowLeft, Info, Lock, Users } from "lucide-react";
import { useTranslations } from "next-intl";
import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { Link } from "@/i18n/navigation";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/app/StateViews";
import { useApiErrorMessage } from "@/hooks/use-api-error-message";
import { getApiErrorStatus } from "@/lib/api-error";
import type { ObjectId } from "@/store/api/api-types";
import { baseApi } from "@/store/api/base-api";
import { chatApi, useDeleteMessageMutation, useGetMessagesInfiniteQuery } from "@/store/features/chat/chat-api";
import type { ChatListQuery, ChatMessage, OutgoingMessage } from "@/store/features/chat/chat-types";
import { senderIdOf } from "@/store/features/chat/chat-utils";
import { useIsOnline, useTypingUserIds } from "@/store/features/realtime/presence-store";
import { useRealtime } from "@/store/features/realtime/SocketProvider";
import { useAppDispatch, useAppStore } from "@/store/hooks";
import type { ActiveChat } from "./active-chat";
import { Composer } from "./Composer";
import { MessageBubble } from "./MessageBubble";

const Bubble = memo(MessageBubble);

export function ConversationPane({ chat, myId, onOpenInfo }: { chat: ActiveChat; myId?: ObjectId; onOpenInfo: () => void }) {
  const t = useTranslations("messages");
  const errorMessage = useApiErrorMessage();
  const dispatch = useAppDispatch();
  const store = useAppStore();
  const { on, sendMessage, sendTyping, markSeen } = useRealtime();
  const { data, error, isLoading, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } = useGetMessagesInfiniteQuery(chat.history);

  // A direct chat with no history yet answers 404: that's simply an empty chat.
  const isNew = getApiErrorStatus(error) === 404;
  const conversationId = chat.conversationId ?? data?.pages[0]?.conversationId;
  /** Newest first (the list renders in a column-reverse scroller, so the newest sits at the bottom). */
  const messages = useMemo(() => data?.pages.flatMap((p) => p.result) ?? [], [data]);

  // Clear the unread badge locally and tell the server we've read it.
  const readConversation = useCallback(() => {
    if (!conversationId) return;
    markSeen(conversationId);
    for (const entry of baseApi.util.selectInvalidatedBy(store.getState(), [{ type: "Conversation", id: "LIST" }])) {
      if (entry.endpointName !== "getChatList") continue;
      dispatch(
        chatApi.util.updateQueryData("getChatList", entry.originalArgs as ChatListQuery, (draft) => {
          for (const page of draft.pages) for (const c of page.data) if (c._id === conversationId) c.unseenMsg = 0;
        }),
      );
    }
  }, [conversationId, markSeen, store, dispatch]);

  useEffect(() => {
    if (data) readConversation();
  }, [data?.pages[0]?.conversationId, readConversation]); // eslint-disable-line react-hooks/exhaustive-deps -- once per loaded conversation

  // Live messages for this conversation go straight into the history cache.
  useEffect(
    () =>
      on<ChatMessage>(chat.event, (message) => {
        if (conversationId && message.conversationId !== conversationId) return;
        const hasCache = !!chatApi.endpoints.getMessages.select(chat.history)(store.getState()).data?.pages.length;
        if (!hasCache) {
          void refetch(); // first message of a brand-new chat
          return;
        }
        dispatch(
          chatApi.util.updateQueryData("getMessages", chat.history, (draft) => {
            if (draft.pages.some((p) => p.result.some((m) => m._id === message._id))) return;
            draft.pages[0].result.unshift(message);
          }),
        );
        if (senderIdOf(message) !== myId) readConversation();
      }),
    [on, chat.event, chat.history, conversationId, myId, store, dispatch, refetch, readConversation],
  );

  const send = useCallback((m: OutgoingMessage) => sendMessage(m), [sendMessage]);
  const typing = useCallback((isTyping: boolean) => conversationId && sendTyping(conversationId, isTyping), [conversationId, sendTyping]);

  const [toDelete, setToDelete] = useState<ChatMessage | null>(null);
  const [deleteMessage, { isLoading: deleting }] = useDeleteMessageMutation();
  const confirmDelete = async () => {
    if (!toDelete) return;
    try {
      await deleteMessage(toDelete._id).unwrap();
      dispatch(
        chatApi.util.updateQueryData("getMessages", chat.history, (draft) => {
          for (const page of draft.pages) {
            const m = page.result.find((x) => x._id === toDelete._id);
            if (m) Object.assign(m, { isDeleted: true, text: "", imageUrl: [], videoUrl: [], pdfUrl: [] });
          }
        }),
      );
      setToDelete(null);
    } catch (err) {
      toast(errorMessage(err));
    }
  };

  const isGroup = chat.type !== "one-two-one";

  return (
    <section aria-label={chat.title} className="flex h-full min-h-0 flex-col">
      <PaneHeader chat={chat} conversationId={conversationId} onOpenInfo={onOpenInfo} />

      <div className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto px-4 py-4" aria-live="polite" aria-relevant="additions">
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="ml-auto h-10 w-1/2" />
            <Skeleton className="h-10 w-3/5" />
          </div>
        ) : error && !isNew ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : !messages.length ? (
          <p className="m-auto text-subhead text-text-secondary">{t("noMessages")}</p>
        ) : (
          <>
            <ol className="flex flex-col-reverse gap-3">
              {messages.map((m, i) => {
                const mine = senderIdOf(m) === myId;
                const older = messages[i + 1];
                return (
                  <li key={m._id}>
                    <Bubble message={m} mine={mine} showSender={isGroup && !mine && (!older || senderIdOf(older) !== senderIdOf(m))} onDelete={setToDelete} />
                  </li>
                );
              })}
            </ol>
            {hasNextPage && (
              <div className="pb-4 text-center">
                <Button variant="ghost" size="sm" disabled={isFetchingNextPage} onClick={() => void fetchNextPage()}>
                  {t("loadOlder")}
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      {chat.readOnly ? (
        <p className="flex items-center gap-2 border-t border-border bg-surface-muted px-4 py-3 text-subhead text-text-secondary">
          <Lock className="size-4 shrink-0" strokeWidth={1.75} />
          {t("readOnly")}
        </p>
      ) : (
        <Composer target={chat.send} onSend={send} onTyping={typing} />
      )}

      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title={t("deleteTitle")}
        description={t("deleteBody")}
        confirmLabel={t("deleteMessage")}
        destructive
        loading={deleting}
        onConfirm={() => void confirmDelete()}
      />
    </section>
  );
}

function PaneHeader({ chat, conversationId, onOpenInfo }: { chat: ActiveChat; conversationId?: ObjectId; onOpenInfo: () => void }) {
  const t = useTranslations("messages");
  const online = useIsOnline(chat.directUserId);
  const typingIds = useTypingUserIds(conversationId);
  const typingName = typingIds.length ? (chat.participants.find((p) => p._id === typingIds[0])?.name.split(" ")[0] ?? t("someone")) : "";
  const status = typingIds.length
    ? t("typing", { count: typingIds.length, name: typingName })
    : online
      ? t("online")
      : chat.type === "one-two-one"
        ? null
        : t("members", { count: chat.participants.length });

  return (
    <header className="flex items-center gap-3 border-b border-border px-3 py-3 sm:px-4">
      <Link
        href="/messages"
        scroll={false}
        aria-label={t("back")}
        className="grid size-9 shrink-0 place-items-center rounded-full text-text outline-none focus-visible:ring-2 focus-visible:ring-brand active:scale-[0.94] md:hidden"
      >
        <ArrowLeft className="size-4.5" strokeWidth={1.75} />
      </Link>
      {chat.type === "one-two-one" ? (
        <UserAvatar name={chat.title} src={chat.image} size="md" />
      ) : (
        <span className="grid size-8 shrink-0 place-items-center rounded-sm border border-border bg-surface-muted text-text">
          <Users className="size-4" strokeWidth={1.75} />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <h2 className="truncate text-subhead-strong text-text">{chat.title}</h2>
        {status && <p className="truncate text-caption text-text-secondary">{status}</p>}
      </div>
      <Button variant="ghost" size="icon" aria-label={chat.type === "chat-group" ? t("groupInfo") : t("conversationInfo")} onClick={onOpenInfo}>
        <Info strokeWidth={1.75} />
      </Button>
    </header>
  );
}
