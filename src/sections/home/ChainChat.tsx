"use client";

import Image from "next/image";
import { ArrowRight, BrainCog, Check, SendHorizontal } from "lucide-react";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";

import { TechChip } from "@/components/shared/blueprint/TechChip";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { users } from "@/constant/mock-items";
import { personName } from "@/lib/mock-copy";
import { duration, ease } from "@/lib/motion";
import { cn } from "@/lib/utils";

type ChatSide = "you" | "them";
type MessageKey =
  | "connected"
  | "hi"
  | "lenses"
  | "marks"
  | "scuff"
  | "meet"
  | "time"
  | "confirmed";

/** Demo conversation structure; text is `home.community.chat.messages.<key>`. */
type ChatMessage =
  | { kind: "system"; key: MessageKey; tone?: "success" }
  | { kind: "text"; from: ChatSide; key: MessageKey }
  | { kind: "item"; from: ChatSide; key: MessageKey }
  | { kind: "proposal" };

const CAMERA_IMAGE = "/images/items/camera.webp";

const messages: ChatMessage[] = [
  { kind: "system", key: "connected" },
  { kind: "text", from: "them", key: "hi" },
  { kind: "item", from: "you", key: "lenses" },
  { kind: "text", from: "them", key: "marks" },
  { kind: "text", from: "you", key: "scuff" },
  { kind: "text", from: "them", key: "meet" },
  { kind: "text", from: "you", key: "time" },
  { kind: "proposal" },
  { kind: "system", key: "confirmed", tone: "success" },
];

const connections = [
  {
    key: "them",
    user: users.puspita,
    item: CAMERA_IMAGE,
    active: true,
    unread: false,
  },
  {
    key: "courier",
    user: users.hossain,
    item: "/images/items/bicycle.webp",
    active: false,
    unread: true,
  },
] as const;

const list = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.32, delayChildren: 0.15 } },
};
const item = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: duration.slow, ease: ease.smooth },
  },
};

/**
 * Full-width 1:1 connection chat preview (MASTER.md §5 #9): connections list +
 * conversation. Chats only exist between two people the AI has connected.
 */
export function ChainChat() {
  const t = useTranslations("home.community.chat");
  const tm = useTranslations("marketplace");
  const you = personName(tm, users.manik);
  const them = personName(tm, users.puspita);

  return (
    <div className="rounded-[28px] border border-border bg-background p-2">
      <div className="grid overflow-hidden rounded-[20px] border border-border bg-surface lg:grid-cols-[300px_1fr]">
        {/* connections (1:1 chats) */}
        <aside
          aria-label={t("connectionsLabel")}
          className="hidden border-r border-border lg:block"
        >
          <p className="flex h-16 items-center border-b border-border px-5 font-mono text-micro text-text-tertiary uppercase">
            {t("connectionsLabel")}
          </p>
          <ul className="p-2">
            {connections.map((c) => (
              <li
                key={c.key}
                className={cn(
                  "flex items-center gap-3 rounded-md border p-3",
                  c.active
                    ? "border-border bg-background"
                    : "border-transparent",
                )}
              >
                <div className="relative">
                  <UserAvatar name={personName(tm, c.user)} size="lg" />
                  <span className="absolute -right-1.5 -bottom-1.5 size-6 overflow-hidden rounded-[6px] border-2 border-surface">
                    <Image
                      src={c.item}
                      alt=""
                      fill
                      sizes="24px"
                      className="object-cover"
                    />
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-subhead-strong text-text">
                      {personName(tm, c.user)}
                    </span>
                    {c.unread && (
                      <span
                        aria-label={t("unread")}
                        className="size-2 shrink-0 rounded-full bg-brand"
                      />
                    )}
                  </div>
                  <p className="truncate font-mono text-micro text-text-tertiary uppercase">
                    {t(`connections.${c.key}.role`)}
                  </p>
                  <p
                    className={cn(
                      "mt-0.5 truncate text-caption",
                      c.unread ? "text-text" : "text-text-secondary",
                    )}
                  >
                    {t(`connections.${c.key}.preview`)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </aside>

        {/* conversation */}
        <div className="flex min-w-0 flex-col">
          <div className="flex h-16 items-center gap-3 border-b border-border px-4 sm:px-6">
            <UserAvatar name={them} size="md" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-subhead-strong text-text">{them}</p>
              <p className="truncate font-mono text-micro text-text-tertiary uppercase">
                {t("headerStatus")}
              </p>
            </div>
            <TechChip className="hidden sm:inline-flex">
              <BrainCog className="size-3 text-brand" strokeWidth={2} />
              {t("aiChip")}
            </TechChip>
          </div>

          {/* context strip */}
          <div className="flex items-center gap-3 border-b border-border bg-background px-4 py-2.5 sm:px-6">
            <span className="font-mono text-micro text-text-tertiary uppercase">
              {t("contextLabel")}
            </span>
            <span className="relative size-7 shrink-0 overflow-hidden rounded-[6px] border border-border">
              <Image
                src={CAMERA_IMAGE}
                alt=""
                fill
                sizes="28px"
                className="object-cover"
              />
            </span>
            <span className="truncate text-subhead-strong text-text">
              {t("contextItem")}
            </span>
            <ArrowRight
              className="hidden size-4 shrink-0 text-text-tertiary sm:block"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span className="hidden truncate text-subhead-strong text-text sm:inline">
              {them}
            </span>
          </div>

          <motion.ol
            aria-label={t("label")}
            className="flex-1 space-y-3 bg-background px-3 py-6 sm:px-8 sm:py-8"
            variants={list}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "0px 0px -120px 0px" }}
          >
            {messages.map((m, i) => (
              <motion.li key={i} variants={item}>
                <Message m={m} you={you} them={them} />
              </motion.li>
            ))}
          </motion.ol>

          {/* decorative composer */}
          <div
            aria-hidden="true"
            className="flex items-center gap-2 border-t border-border px-3 py-3 sm:px-6"
          >
            <div className="flex h-11 flex-1 items-center rounded-full border border-border bg-background px-4 text-subhead text-text-tertiary">
              {t("composer", { name: them })}
            </div>
            <span className="grid size-11 place-items-center rounded-full bg-primary text-on-primary">
              <SendHorizontal className="size-4" strokeWidth={1.75} />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Message({
  m,
  you,
  them,
}: {
  m: ChatMessage;
  you: string;
  them: string;
}) {
  const t = useTranslations("home.community.chat");

  if (m.kind === "system") {
    return (
      <div className="flex justify-center">
        <span
          className={cn(
            "flex max-w-[90%] items-center gap-1.5 rounded-full border px-3 py-1.5 text-center font-mono text-micro uppercase",
            m.tone === "success"
              ? "border-success/40 bg-success-soft text-success-text"
              : "border-border bg-surface text-text-secondary",
          )}
        >
          {m.tone === "success" ? (
            <Check className="size-3 shrink-0" strokeWidth={2.5} />
          ) : (
            <BrainCog className="size-3 shrink-0 text-brand" strokeWidth={2} />
          )}
          {t(`messages.${m.key}`, { you, them })}
        </span>
      </div>
    );
  }

  if (m.kind === "proposal") {
    return (
      <div className="relative bolts mx-auto w-full max-w-sm rounded-card border border-text bg-surface p-4 ring-1 ring-text">
        <p className="font-mono text-micro text-text-tertiary uppercase">
          {t("proposal.title")}
        </p>
        <ul className="mt-2 space-y-1">
          {[t("proposal.when"), t("proposal.what", { you, them })].map(
            (line) => (
              <li key={line} className="text-subhead-strong text-text">
                {line}
              </li>
            ),
          )}
        </ul>
        <div className="mt-3 flex flex-wrap gap-2 border-t border-border pt-3">
          {[you, them].map((name) => (
            <span
              key={name}
              className="flex items-center gap-1.5 rounded-full border border-border py-0.5 pr-2.5 pl-0.5 text-caption text-text"
            >
              <UserAvatar name={name} size="sm" />
              {name}
              <Check className="size-3 text-success-text" strokeWidth={2.5} />
            </span>
          ))}
        </div>
      </div>
    );
  }

  const mine = m.from === "you";

  return (
    <div className={cn("flex items-end gap-2", mine && "flex-row-reverse")}>
      {!mine && <UserAvatar name={them} size="sm" className="mb-0.5" />}
      <div
        className={cn(
          "flex max-w-[82%] flex-col gap-1.5 sm:max-w-[60%]",
          mine ? "items-end" : "items-start",
        )}
      >
        <p
          className={cn(
            "rounded-[18px] px-3.5 py-2 text-subhead",
            mine
              ? "rounded-br-md bg-primary text-on-primary"
              : "rounded-bl-md border border-border bg-surface text-text",
          )}
        >
          {t(`messages.${m.key}`, { you, them })}
        </p>
        {m.kind === "item" && (
          <div className="relative bolts bolts-sm flex w-full max-w-60 min-w-0 items-center gap-3 rounded-card border border-border bg-surface p-2 pr-3">
            <div className="relative size-14 shrink-0 overflow-hidden rounded-md bg-surface-muted">
              <Image
                src={CAMERA_IMAGE}
                alt={t("contextItem")}
                fill
                sizes="56px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="truncate text-subhead-strong text-text">
                {t("contextItem")}
              </p>
              <span className="mt-1 inline-block rounded-full border border-border px-2 py-0.5 font-mono text-micro text-text-secondary uppercase">
                {t("condition")}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
