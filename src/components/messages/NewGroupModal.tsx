"use client";

import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { toast } from "sonner";

import { useRouter } from "@/i18n/navigation";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FormAlert } from "@/components/ui/form-alert";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { appLinks } from "@/constant/app-navigation";
import { useApiErrorMessage } from "@/hooks/use-api-error-message";
import { useFormat } from "@/hooks/use-format";
import type { ObjectId, PublicUser } from "@/store/api/api-types";
import { useCreateChatGroupMutation } from "@/store/features/chat/chat-api";

/** Create a group from people you've already chatted with (the API needs 2+ others). */
export function NewGroupModal({
  open,
  onOpenChange,
  candidates,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  candidates: PublicUser[];
}) {
  const id = useId();
  const t = useTranslations("messages");
  const f = useFormat();
  const errorMessage = useApiErrorMessage();
  const router = useRouter();
  const [name, setName] = useState("");
  const [picked, setPicked] = useState<Set<ObjectId>>(() => new Set());
  const [create, { isLoading, error, reset }] = useCreateChatGroupMutation();

  const close = (o: boolean) => {
    onOpenChange(o);
    if (!o) {
      setName("");
      setPicked(new Set());
      reset();
    }
  };

  const toggle = (userId: ObjectId, on: boolean) =>
    setPicked((prev) => {
      const next = new Set(prev);
      if (on) next.add(userId);
      else next.delete(userId);
      return next;
    });

  const canCreate = name.trim().length > 0 && picked.size >= 2 && !isLoading;

  return (
    <Modal open={open} onOpenChange={close} title={t("newGroup")} description={t("groupMembersHint")}>
      <form
        className="space-y-5"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!canCreate) return;
          try {
            await create({ name: name.trim(), participants: [...picked] }).unwrap();
            toast(t("groupCreated"));
            close(false);
            router.push(appLinks.messages, { scroll: false });
          } catch {
            /* shown below */
          }
        }}
      >
        {error && <FormAlert>{errorMessage(error)}</FormAlert>}
        <div>
          <label htmlFor={`${id}-name`} className="mb-1.5 block text-subhead-strong text-text">
            {t("groupName")}
          </label>
          <Input id={`${id}-name`} value={name} maxLength={80} required onChange={(e) => setName(e.target.value)} />
        </div>

        <fieldset>
          <legend className="text-subhead-strong text-text">
            {t("groupMembers")} <span className="font-mono text-caption text-text-tertiary">{f.number(picked.size)}</span>
          </legend>
          {!candidates.length ? (
            <p className="mt-2 text-subhead text-text-secondary">{t("noCandidates")}</p>
          ) : (
            <ul className="mt-2 max-h-72 divide-y divide-border overflow-y-auto rounded-card border border-border">
              {candidates.map((c) => (
                <li key={c._id}>
                  <label className="flex cursor-pointer items-center gap-3 px-3 py-2.5">
                    <Checkbox checked={picked.has(c._id)} onCheckedChange={(v) => toggle(c._id, v === true)} />
                    <UserAvatar name={c.name} src={c.profile_image} size="md" />
                    <span className="truncate text-subhead-strong text-text">{c.name}</span>
                  </label>
                </li>
              ))}
            </ul>
          )}
        </fieldset>

        <Button type="submit" block disabled={!canCreate}>
          {t("createGroup")}
        </Button>
      </form>
    </Modal>
  );
}
