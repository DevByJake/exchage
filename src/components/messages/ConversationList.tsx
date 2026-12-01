"use client";

import { MessagesSquare, Plus, Search, Users } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useId, useMemo, useState } from "react";

import { Link } from "@/i18n/navigation";
import { CountBadge } from "@/components/app/NotificationBell";
import { RelativeTime } from "@/components/app/RelativeTime";
import { EmptyState, ErrorState } from "@/components/app/StateViews";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ListSkeleton } from "@/components/ui/skeleton";
import { appLinks } from "@/constant/app-navigation";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { cn } from "@/lib/utils";
import type { ObjectId } from "@/store/api/api-types";
import { useGetChatListInfiniteQuery } from "@/store/features/chat/chat-api";
import type { Conversation, ConversationType } from "@/store/features/chat/chat-types";
import { conversationImage, conversationTitle, lastMessagePreview } from "@/store/features/chat/chat-utils";
import { useIsOnline } from "@/store/features/realtime/presence-store";
import { useRealtime } from "@/store/features/realtime/SocketProvider";
import { useChatCopy } from "./use-chat-copy";

const FILTERS: { key: "all" | "direct" | "bonds" | "groups"; value: ConversationType | undefined }[] = [
  { key: "all", value: undefined },
  { key: "direct", value: "one-two-one" },
  { key: "bonds", value: "bond-link-group" },
  { key: "groups", value: "chat-group" },
];

export function ConversationList({
  activeId,
  myId,
  onNewGroup,
}: {
  activeId?: ObjectId;
  myId?: ObjectId;
  onNewGroup: () => void;
}) {
  const id = useId();
  const t = useTranslations("messages");
  const tc = useTranslations("common.actions");
  const [search, setSearch] = useState("");
  const [type, setType] = useState<ConversationType | undefined>(undefined);
  const searchTerm = useDebouncedValue(search.trim(), 300);
  // `{}` for the default view so it shares the cache with the nav badge.
  const arg = searchTerm || type ? { searchTerm: searchTerm || undefined, type } : {};
  const { data, error, isLoading, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } = useGetChatListInfiniteQuery(arg);
  const rows = useMemo(() => data?.pages.flatMap((p) => p.data) ?? [], [data]);

  // Ask who's online among direct-chat partners (then kept live by `user-status`).
  const { connected, requestOnline } = useRealtime();
  const directIds = useMemo(() => rows.flatMap((r) => (r.type === "one-two-one" && r.userData ? [r.userData._id] : [])).join(","), [rows]);
  useEffect(() => {
    if (connected && directIds) requestOnline(directIds.split(","));
  }, [connected, directIds, requestOnline]);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 px-4 pt-4">
        <h1 className="text-title2 text-text">{t("title")}</h1>
        <Button variant="secondary" size="sm" onClick={onNewGroup}>
          <Plus strokeWidth={1.75} />
          {t("newGroup")}
        </Button>
      </div>

      <div className="relative mx-4 mt-4">
        <label htmlFor={`${id}-q`} className="sr-only">
          {t("search")}
        </label>
        <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-text-tertiary" strokeWidth={1.75} />
        <Input id={`${id}-q`} type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("search")} className="h-11 pl-10" />
      </div>

      <div role="group" aria-label={t("filtersLabel")} className="mt-3 overflow-x-auto px-4 scrollbar-none">
        <div className="flex w-max gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              aria-pressed={type === f.value}
              onClick={() => setType(f.value)}
              className={cn(
                "h-8 cursor-pointer rounded-full px-3 text-caption outline-none focus-visible:ring-2 focus-visible:ring-brand",
                type === f.value ? "bg-primary text-on-primary" : "bg-surface-muted text-text-secondary",
              )}
            >
              {t(`filters.${f.key}`)}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 min-h-0 flex-1 overflow-y-auto px-2 pb-4">
        {isLoading ? (
          <ListSkeleton rows={4} className="px-2" />
        ) : error ? (
          <ErrorState error={error} onRetry={refetch} className="mx-2" />
        ) : !rows.length ? (
          <EmptyState icon={MessagesSquare} title={t("empty.title")} hint={t("empty.hint")} className="mx-2" />
        ) : (
          <>
            <ul className="space-y-0.5">
              {rows.map((c) => (
                <li key={c._id}>
                  <ConversationRow conversation={c} active={c._id === activeId} myId={myId} />
                </li>
              ))}
            </ul>
            {hasNextPage && (
              <Button variant="ghost" size="sm" block className="mt-2" disabled={isFetchingNextPage} onClick={() => void fetchNextPage()}>
                {tc("loadMore")}
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function ConversationRow({ conversation: c, active, myId }: { conversation: Conversation; active: boolean; myId?: ObjectId }) {
  const t = useTranslations("messages");
  const copy = useChatCopy();
  const online = useIsOnline(c.type === "one-two-one" ? c.userData?._id : null);
  const title = conversationTitle(c, copy.titles);
  const at = c.lastMessage?.createdAt ?? c.updated_at;

  return (
    <Link
      href={appLinks.conversation(c._id)}
      scroll={false}
      aria-current={active ? "true" : undefined}
      className={cn(
        "flex items-center gap-3 rounded-md border p-2.5 outline-none focus-visible:ring-2 focus-visible:ring-brand",
        active ? "border-border bg-surface" : "border-transparent",
      )}
    >
      <span className="relative">
        {c.type === "one-two-one" ? (
          <UserAvatar name={title} src={conversationImage(c)} size="lg" />
        ) : (
          <span className="grid size-11 place-items-center rounded-md border border-border bg-surface-muted text-text">
            <Users className="size-4.5" strokeWidth={1.75} />
          </span>
        )}
        {online && <span aria-label={t("online")} className="absolute -right-0.5 -bottom-0.5 size-3 rounded-full border-2 border-background bg-success" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-2">
          <span className={cn("truncate text-subhead-strong", c.unseenMsg ? "text-text" : "text-text")}>{title}</span>
          {at && <RelativeTime date={at} className="shrink-0 font-mono text-micro text-text-tertiary uppercase" />}
        </span>
        <span className="flex items-center justify-between gap-2">
          <span className={cn("truncate text-caption", c.unseenMsg ? "text-text" : "text-text-secondary")}>{lastMessagePreview(c, myId, copy.preview)}</span>
          {c.unseenMsg > 0 && <CountBadge count={c.unseenMsg} />}
        </span>
      </span>
    </Link>
  );
}
