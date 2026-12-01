"use client";

import { useTranslations } from "next-intl";
import Image from "next/image";
import { Check, CheckCheck, FileText, Trash2 } from "lucide-react";

import { UserAvatar } from "@/components/shared/UserAvatar";
import { useFormat } from "@/hooks/use-format";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/store/features/chat/chat-types";
import { senderOf } from "@/store/features/chat/chat-utils";

const fileName = (url: string, fallback: string) => decodeURIComponent(url.split("/").pop()?.split("?")[0] || fallback);

/** One message. Memoised by the list (stable props), so typing elsewhere doesn't re-render history. */
export function MessageBubble({
  message,
  mine,
  showSender,
  onDelete,
}: {
  message: ChatMessage;
  mine: boolean;
  showSender: boolean;
  onDelete: (message: ChatMessage) => void;
}) {
  const t = useTranslations("messages");
  const f = useFormat();
  const sender = senderOf(message);
  const seen = message.seen || (message.seenCount ?? 0) > 0;
  const hasAttachments = !message.isDeleted && (message.imageUrl.length > 0 || message.videoUrl.length > 0 || message.pdfUrl.length > 0);

  return (
    <div className={cn("flex items-end gap-2", mine && "flex-row-reverse")}>
      {!mine && showSender && <UserAvatar name={sender?.name ?? "?"} src={sender?.profile_image} size="sm" className="mb-5" />}
      <div className={cn("flex max-w-[82%] flex-col gap-1 sm:max-w-[65%]", mine ? "items-end" : "items-start", !mine && !showSender && "ml-0")}>
        {!mine && showSender && sender && <span className="px-1 font-mono text-micro text-text-tertiary uppercase">{sender.name}</span>}

        {message.isDeleted ? (
          <p className="rounded-[18px] border border-dashed border-border-strong px-3.5 py-2 text-subhead text-text-tertiary italic">{t("deleted")}</p>
        ) : (
          <>
            {hasAttachments && (
              <div className={cn("grid gap-1.5", message.imageUrl.length > 1 && "grid-cols-2")}>
                {message.imageUrl.map((src) => (
                  <a key={src} href={src} target="_blank" rel="noreferrer" className="relative block aspect-square w-40 overflow-hidden rounded-card border border-border bg-surface-muted sm:w-48">
                    <Image src={src} alt="" fill sizes="192px" unoptimized className="object-cover" />
                  </a>
                ))}
                {message.videoUrl.map((src) => (
                  <video key={src} src={src} controls preload="metadata" className="w-64 rounded-card border border-border" />
                ))}
                {message.pdfUrl.map((src) => (
                  <a
                    key={src}
                    href={src}
                    target="_blank"
                    rel="noreferrer"
                    className="flex max-w-64 items-center gap-2 rounded-md border border-border bg-surface px-3 py-2 text-subhead-strong text-text"
                  >
                    <FileText className="size-4 shrink-0" strokeWidth={1.75} />
                    <span className="truncate">{fileName(src, t("attachment"))}</span>
                  </a>
                ))}
              </div>
            )}
            {message.text && (
              <p
                className={cn(
                  "rounded-[18px] px-3.5 py-2 text-subhead break-words whitespace-pre-wrap",
                  mine ? "rounded-br-md bg-primary text-on-primary" : "rounded-bl-md border border-border bg-surface text-text",
                )}
              >
                {message.text}
              </p>
            )}
          </>
        )}

        <span className="flex items-center gap-1.5 px-1 font-mono text-micro text-text-tertiary">
          <time dateTime={message.createdAt}>{f.time(message.createdAt)}</time>
          {mine && !message.isDeleted && (seen ? <CheckCheck aria-label={t("seen")} className="size-3.5 text-brand" strokeWidth={2} /> : <Check aria-label={t("sent")} className="size-3.5" strokeWidth={2} />)}
          {mine && !message.isDeleted && (
            <button
              type="button"
              onClick={() => onDelete(message)}
              aria-label={t("deleteMessage")}
              className="grid size-6 cursor-pointer place-items-center rounded-sm text-text-tertiary outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <Trash2 className="size-3.5" strokeWidth={1.75} />
            </button>
          )}
        </span>
      </div>
    </div>
  );
}
