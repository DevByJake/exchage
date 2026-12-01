"use client";

import { useTranslations } from "next-intl";
import Image from "next/image";
import { ImagePlus, LoaderCircle } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";

import { Link } from "@/i18n/navigation";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { NativeSelect } from "@/components/ui/native-select";
import { Skeleton } from "@/components/ui/skeleton";
import { appLinks } from "@/constant/app-navigation";
import { useApiErrorMessage } from "@/hooks/use-api-error-message";
import { useFormat } from "@/hooks/use-format";
import type { ObjectId, PublicUser } from "@/store/api/api-types";
import {
  useAddChatGroupMemberMutation,
  useGetMediaFilesQuery,
  useRemoveChatGroupMemberMutation,
  useUpdateChatGroupMutation,
} from "@/store/features/chat/chat-api";
import type { ActiveChat } from "./active-chat";

const isVideo = (url: string) => /\.(mp4|mov|webm)(\?|$)/i.test(url);

/** Details for the open conversation: links, members (groups), shared media. */
export function ChatInfoModal({
  chat,
  myId,
  candidates,
  open,
  onOpenChange,
}: {
  chat: ActiveChat;
  myId?: ObjectId;
  /** People you've chatted with directly (to add to a group). */
  candidates: PublicUser[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useTranslations("messages");
  const group = chat.type === "chat-group" ? chat.row?.chatGroup : null;
  const isCreator = !!group && group.creator === myId;

  return (
    <Modal open={open} onOpenChange={onOpenChange} title={chat.type === "chat-group" ? t("groupInfo") : chat.title}>
      <div className="space-y-7">
        {chat.type === "one-two-one" && chat.directUserId && (
          <Link href={appLinks.user(chat.directUserId)} className={buttonVariants({ variant: "secondary", block: true })}>
            {t("viewProfile")}
          </Link>
        )}
        {chat.type === "bond-link-group" && chat.row?.bondLink && (
          <Link href={appLinks.bond(chat.row.bondLink._id)} className={buttonVariants({ variant: "secondary", block: true })}>
            {t("viewBond")}
          </Link>
        )}

        {group && isCreator && <GroupSettings groupId={group._id} name={group.name} />}

        {chat.type !== "one-two-one" && (
          <Members chat={chat} myId={myId} groupId={group?._id} canManage={isCreator} candidates={candidates} />
        )}

        {chat.conversationId && <SharedMedia conversationId={chat.conversationId} />}
      </div>
    </Modal>
  );
}

function GroupSettings({ groupId, name: initialName }: { groupId: ObjectId; name: string }) {
  const id = useId();
  const t = useTranslations("messages");
  const errorMessage = useApiErrorMessage();
  const [name, setName] = useState(initialName);
  const [update, { isLoading }] = useUpdateChatGroupMutation();

  const save = async (patch: { name?: string; image?: File }) => {
    try {
      await update({ id: groupId, ...patch }).unwrap();
      toast(t("groupUpdated"));
    } catch (err) {
      toast(errorMessage(err));
    }
  };

  return (
    <div className="space-y-3">
      <form
        className="flex items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim() && name.trim() !== initialName) void save({ name: name.trim() });
        }}
      >
        <div className="flex-1">
          <label htmlFor={`${id}-name`} className="mb-1.5 block text-subhead-strong text-text">
            {t("groupName")}
          </label>
          <Input id={`${id}-name`} value={name} maxLength={80} onChange={(e) => setName(e.target.value)} />
        </div>
        <Button type="submit" variant="secondary" disabled={isLoading || !name.trim() || name.trim() === initialName}>
          {t("rename")}
        </Button>
      </form>
      <label className={buttonVariants({ variant: "ghost", size: "sm", className: "cursor-pointer" })}>
        {isLoading ? <LoaderCircle className="animate-spin" strokeWidth={2} /> : <ImagePlus strokeWidth={1.75} />}
        {t("groupPhoto")}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          disabled={isLoading}
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) void save({ image: file });
          }}
        />
      </label>
    </div>
  );
}

function Members({
  chat,
  myId,
  groupId,
  canManage,
  candidates,
}: {
  chat: ActiveChat;
  myId?: ObjectId;
  groupId?: ObjectId;
  canManage: boolean;
  candidates: PublicUser[];
}) {
  const id = useId();
  const t = useTranslations("messages");
  const errorMessage = useApiErrorMessage();
  const f = useFormat();
  const tc = useTranslations("common.actions");
  const [pick, setPick] = useState("");
  const [add, { isLoading: adding }] = useAddChatGroupMemberMutation();
  const [remove, { isLoading: removing, originalArgs }] = useRemoveChatGroupMemberMutation();
  const memberIds = new Set(chat.participants.map((p) => p._id));
  const addable = candidates.filter((c) => !memberIds.has(c._id));

  const run = async (action: Promise<unknown>, done: string) => {
    try {
      await action;
      toast(done);
    } catch (err) {
      toast(errorMessage(err));
    }
  };

  return (
    <div>
      <h3 className="text-body-strong text-text">
        {t("groupMembers")} <span className="font-mono text-caption text-text-tertiary">{f.number(chat.participants.length)}</span>
      </h3>
      <ul className="mt-3 divide-y divide-border rounded-card border border-border">
        {chat.participants.map((p) => (
          <li key={p._id} className="flex items-center gap-3 px-3 py-2.5">
            <UserAvatar name={p.name} src={p.profile_image} size="md" />
            <Link href={appLinks.user(p._id)} className="min-w-0 flex-1 truncate text-subhead-strong text-text outline-none focus-visible:underline">
              {p.name}
              {p._id === myId && <span className="text-text-tertiary"> {t("you")}</span>}
            </Link>
            {canManage && groupId && p._id !== myId && (
              <Button
                variant="ghost"
                size="sm"
                disabled={removing && originalArgs?.memberId === p._id}
                onClick={() => void run(remove({ id: groupId, memberId: p._id }).unwrap(), t("memberRemoved", { name: p.name }))}
              >
                {tc("remove")}
              </Button>
            )}
          </li>
        ))}
      </ul>

      {canManage && groupId && addable.length > 0 && (
        <form
          className="mt-3 flex items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (pick) void run(add({ id: groupId, memberId: pick }).unwrap(), t("memberAdded")).then(() => setPick(""));
          }}
        >
          <div className="flex-1">
            <label htmlFor={`${id}-add`} className="sr-only">
              {t("addMember")}
            </label>
            <NativeSelect id={`${id}-add`} value={pick} onChange={(e) => setPick(e.target.value)}>
              <option value="">{t("chooseMember")}</option>
              {addable.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </NativeSelect>
          </div>
          <Button type="submit" variant="secondary" disabled={!pick || adding}>
            {t("addMember")}
          </Button>
        </form>
      )}
    </div>
  );
}

function SharedMedia({ conversationId }: { conversationId: ObjectId }) {
  const t = useTranslations("messages");
  const { data, isLoading } = useGetMediaFilesQuery({ conversationId });
  const urls = data?.urls ?? [];

  return (
    <div>
      <h3 className="text-body-strong text-text">{t("sharedMedia")}</h3>
      {isLoading ? (
        <div className="mt-3 grid grid-cols-3 gap-1.5">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="aspect-square" />
          ))}
        </div>
      ) : !urls.length ? (
        <p className="mt-2 text-subhead text-text-secondary">{t("noMedia")}</p>
      ) : (
        <ul className="mt-3 grid grid-cols-3 gap-1.5">
          {urls.map((src) => (
            <li key={src}>
              <a href={src} target="_blank" rel="noreferrer" className="relative block aspect-square overflow-hidden rounded-md border border-border bg-surface-muted">
                {isVideo(src) ? (
                  <video src={src} preload="metadata" muted className="size-full object-cover" />
                ) : (
                  <Image src={src} alt="" fill sizes="160px" unoptimized className="object-cover" />
                )}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
