"use client";

import Image from "next/image";
import { ArrowRight, BrainCog, Check, SendHorizontal } from "lucide-react";
import { motion } from "motion/react";

import { TechChip } from "@/components/shared/blueprint/TechChip";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { community, type ChatMessage } from "@/constant/home-content";
import { duration, ease } from "@/lib/motion";
import { cn } from "@/lib/utils";

const { chat } = community;

const list = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.32, delayChildren: 0.15 } },
};
const item = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: duration.slow, ease: ease.smooth } },
};

/**
 * Full-width 1:1 connection chat preview (MASTER.md §5 #9): connections list +
 * conversation. Chats only exist between two people the AI has connected.
 */
export function ChainChat() {
  return (
    <div className="rounded-[28px] border border-border bg-background p-2">
      <div className="grid overflow-hidden rounded-[20px] border border-border bg-surface lg:grid-cols-[300px_1fr]">
        {/* connections (1:1 chats) */}
        <aside aria-label={chat.connectionsLabel} className="hidden border-r border-border lg:block">
          <p className="flex h-16 items-center border-b border-border px-5 font-mono text-micro text-text-tertiary uppercase">
            {chat.connectionsLabel}
          </p>
          <ul className="p-2">
            {chat.connections.map((c) => (
              <li
                key={c.name}
                className={cn("flex items-center gap-3 rounded-md border p-3", c.active ? "border-border bg-background" : "border-transparent")}
              >
                <div className="relative">
                  <UserAvatar name={c.name} size="lg" />
                  <span className="absolute -right-1.5 -bottom-1.5 size-6 overflow-hidden rounded-[6px] border-2 border-surface">
                    <Image src={c.item} alt="" fill sizes="24px" className="object-cover" />
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-subhead-strong text-text">{c.name}</span>
                    {c.unread && <span aria-label="Unread" className="size-2 shrink-0 rounded-full bg-brand" />}
                  </div>
                  <p className="truncate font-mono text-micro text-text-tertiary uppercase">{c.role}</p>
                  <p className={cn("mt-0.5 truncate text-caption", c.unread ? "text-text" : "text-text-secondary")}>{c.preview}</p>
                </div>
              </li>
            ))}
          </ul>
        </aside>

        {/* conversation */}
        <div className="flex min-w-0 flex-col">
          <div className="flex h-16 items-center gap-3 border-b border-border px-4 sm:px-6">
            <UserAvatar name={chat.them} size="md" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-subhead-strong text-text">{chat.them}</p>
              <p className="truncate font-mono text-micro text-text-tertiary uppercase">{chat.headerStatus}</p>
            </div>
            <TechChip className="hidden sm:inline-flex">
              <BrainCog className="size-3 text-brand" strokeWidth={2} />
              {chat.aiChip}
            </TechChip>
          </div>

          {/* context strip */}
          <div className="flex items-center gap-3 border-b border-border bg-background px-4 py-2.5 sm:px-6">
            <span className="font-mono text-micro text-text-tertiary uppercase">{chat.contextLabel}</span>
            <span className="relative size-7 shrink-0 overflow-hidden rounded-[6px] border border-border">
              <Image src={chat.contextItem.image} alt="" fill sizes="28px" className="object-cover" />
            </span>
            <span className="truncate text-subhead-strong text-text">{chat.contextItem.title}</span>
            <ArrowRight className="hidden size-4 shrink-0 text-text-tertiary sm:block" strokeWidth={1.75} aria-hidden="true" />
            <span className="hidden truncate text-subhead-strong text-text sm:inline">{chat.them}</span>
          </div>

          <motion.ol
            aria-label={chat.label}
            className="flex-1 space-y-3 bg-background px-3 py-6 sm:px-8 sm:py-8"
            variants={list}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "0px 0px -120px 0px" }}
          >
            {chat.messages.map((m, i) => (
              <motion.li key={i} variants={item}>
                <Message m={m} />
              </motion.li>
            ))}
          </motion.ol>

          {/* decorative composer */}
          <div aria-hidden="true" className="flex items-center gap-2 border-t border-border px-3 py-3 sm:px-6">
            <div className="flex h-11 flex-1 items-center rounded-full border border-border bg-background px-4 text-subhead text-text-tertiary">
              {chat.composer}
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

function Message({ m }: { m: ChatMessage }) {
  if (m.kind === "system") {
    return (
      <div className="flex justify-center">
        <span
          className={cn(
            "flex max-w-[90%] items-center gap-1.5 rounded-full border px-3 py-1.5 text-center font-mono text-micro uppercase",
            m.tone === "success" ? "border-success/40 bg-success-soft text-success-text" : "border-border bg-surface text-text-secondary",
          )}
        >
          {m.tone === "success" ? (
            <Check className="size-3 shrink-0" strokeWidth={2.5} />
          ) : (
            <BrainCog className="size-3 shrink-0 text-brand" strokeWidth={2} />
          )}
          {m.text}
        </span>
      </div>
    );
  }

  if (m.kind === "proposal") {
    return (
      <div className="mx-auto w-full max-w-sm rounded-card border border-text bg-surface p-4 ring-1 ring-text">
        <p className="font-mono text-micro text-text-tertiary uppercase">{m.title}</p>
        <ul className="mt-2 space-y-1">
          {m.lines.map((line) => (
            <li key={line} className="text-subhead-strong text-text">
              {line}
            </li>
          ))}
        </ul>
        <div className="mt-3 flex flex-wrap gap-2 border-t border-border pt-3">
          {[chat.you, chat.them].map((name) => (
            <span key={name} className="flex items-center gap-1.5 rounded-full border border-border py-0.5 pr-2.5 pl-0.5 text-caption text-text">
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
      {!mine && <UserAvatar name={chat.them} size="sm" className="mb-0.5" />}
      <div className={cn("flex max-w-[82%] flex-col gap-1.5 sm:max-w-[60%]", mine ? "items-end" : "items-start")}>
        {m.text && (
          <p
            className={cn(
              "rounded-[18px] px-3.5 py-2 text-subhead",
              mine ? "rounded-br-md bg-primary text-on-primary" : "rounded-bl-md border border-border bg-surface text-text",
            )}
          >
            {m.text}
          </p>
        )}
        {m.kind === "item" && (
          <div className="flex w-full max-w-60 min-w-0 items-center gap-3 rounded-card border border-border bg-surface p-2 pr-3">
            <div className="relative size-14 shrink-0 overflow-hidden rounded-md bg-surface-muted">
              <Image src={m.item.image} alt={m.item.title} fill sizes="56px" className="object-cover" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-subhead-strong text-text">{m.item.title}</p>
              <span className="mt-1 inline-block rounded-full border border-border px-2 py-0.5 font-mono text-micro text-text-secondary uppercase">
                {m.item.condition}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
