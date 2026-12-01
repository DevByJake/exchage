"use client";

import { useTranslations } from "next-intl";
import { MessagesSquare, SearchX } from "lucide-react";
import { useMemo, useState } from "react";

import { Link } from "@/i18n/navigation";
import { EmptyState, ErrorState } from "@/components/app/StateViews";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { ObjectId, PublicUser } from "@/store/api/api-types";
import { useGetChatListInfiniteQuery } from "@/store/features/chat/chat-api";
import { useCurrentUser } from "@/store/features/user/use-current-user";
import { useGetPublicProfileQuery } from "@/store/features/user/user-api";
import { chatFromRow, chatFromUser, type ActiveChat } from "./active-chat";
import { useChatCopy } from "./use-chat-copy";
import { ChatInfoModal } from "./ChatInfoModal";
import { ConversationList } from "./ConversationList";
import { ConversationPane } from "./ConversationPane";
import { NewGroupModal } from "./NewGroupModal";

/**
 * Two-pane inbox (MASTER.md §5c). The open chat lives in the URL
 * (`?c=<conversationId>` or `?user=<profileId>` for a new direct chat), so it
 * survives reloads and works with back/forward. One pane at a time on mobile.
 */
export function MessagesView({ conversationId, userId }: { conversationId?: ObjectId; userId?: ObjectId }) {
  const t = useTranslations("messages");
  const copy = useChatCopy();
  const { profile } = useCurrentUser();
  const myId = profile?._id;
  // Same `{}` arg as the nav badge: one shared cache.
  const list = useGetChatListInfiniteQuery({});
  const rows = useMemo(() => list.data?.pages.flatMap((p) => p.data) ?? [], [list.data]);

  const candidates = useMemo(
    () => rows.flatMap((r): PublicUser[] => (r.type === "one-two-one" && r.userData ? [r.userData] : [])),
    [rows],
  );

  const existingDirect = userId ? rows.find((r) => r.type === "one-two-one" && r.userData?._id === userId) : undefined;
  const row = conversationId ? rows.find((r) => r._id === conversationId) : existingDirect;
  const needsProfile = !!userId && !existingDirect && !list.isLoading && userId !== myId;
  const person = useGetPublicProfileQuery(userId ?? "", { skip: !needsProfile });

  const chat: ActiveChat | null = useMemo(() => {
    if (row) return chatFromRow(row, copy.titles);
    if (needsProfile && person.data) return chatFromUser({ _id: person.data._id, name: person.data.name, profile_image: person.data.profile_image });
    return null;
  }, [row, needsProfile, person.data, copy.titles]);

  const wantsChat = !!conversationId || !!userId;
  const [infoOpen, setInfoOpen] = useState(false);
  const [groupOpen, setGroupOpen] = useState(false);

  let pane: React.ReactNode;
  if (chat) {
    pane = <ConversationPane key={chat.key} chat={chat} myId={myId} onOpenInfo={() => setInfoOpen(true)} />;
  } else if (!wantsChat) {
    pane = <PaneMessage icon={MessagesSquare} title={t("pick.title")} hint={t("pick.hint")} />;
  } else if (list.isLoading || person.isLoading || person.isFetching) {
    pane = (
      <div className="space-y-3 p-4">
        <Skeleton className="h-10 w-1/2" />
        <Skeleton className="h-10 w-2/3" />
      </div>
    );
  } else if (person.error) {
    pane = <ErrorState error={person.error} onRetry={person.refetch} className="m-4" />;
  } else {
    pane = <PaneMessage icon={SearchX} title={t("notFound.title")} hint={t("notFound.hint")} back />;
  }

  return (
    <div className="h-[calc(100dvh-4rem)] lg:h-dvh">
      <div className="grid h-full md:grid-cols-[320px_1fr] xl:grid-cols-[360px_1fr]">
        <aside className={cn("min-h-0 border-border md:block md:border-r", wantsChat ? "hidden" : "block")}>
          <ConversationList activeId={chat?.conversationId} myId={myId} onNewGroup={() => setGroupOpen(true)} />
        </aside>
        <div className={cn("min-h-0 min-w-0", wantsChat ? "block" : "hidden md:block")}>{pane}</div>
      </div>

      {chat && <ChatInfoModal key={chat.key} chat={chat} myId={myId} candidates={candidates} open={infoOpen} onOpenChange={setInfoOpen} />}
      <NewGroupModal open={groupOpen} onOpenChange={setGroupOpen} candidates={candidates} />
    </div>
  );
}

function PaneMessage({ icon, title, hint, back }: { icon: typeof MessagesSquare; title: string; hint: string; back?: boolean }) {
  const t = useTranslations("messages");
  return (
    <div className="grid h-full place-items-center p-6">
      <EmptyState
        icon={icon}
        title={title}
        hint={hint}
        className="w-full max-w-md"
        action={
          back ? (
            <Link href="/messages" className={buttonVariants({ variant: "secondary", size: "sm" })}>
              {t("back")}
            </Link>
          ) : undefined
        }
      />
    </div>
  );
}
