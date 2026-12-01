"use client";

import { FileText, ImageIcon, LoaderCircle, Paperclip, SendHorizontal, Video, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useApiErrorMessage } from "@/hooks/use-api-error-message";
import { useUploadConversationFilesMutation } from "@/store/features/chat/chat-api";
import type { OutgoingMessage } from "@/store/features/chat/chat-types";

/** API_WEBSITE.md §8 upload limits. */
const LIMITS = { image: 5, video: 1, pdf: 2 } as const;
const MAX_BYTES = 50 * 1024 * 1024;
const MAX_TEXT = 5000;

type Kind = keyof typeof LIMITS;
const kindOf = (f: File): Kind | null =>
  f.type.startsWith("image/") ? "image" : f.type.startsWith("video/") ? "video" : f.type === "application/pdf" ? "pdf" : null;

export function Composer({
  target,
  onSend,
  onTyping,
}: {
  target: OutgoingMessage;
  onSend: (message: OutgoingMessage) => void;
  onTyping: (isTyping: boolean) => void;
}) {
  const id = useId();
  const t = useTranslations("messages");
  const errorMessage = useApiErrorMessage();
  const [text, setText] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const fileInput = useRef<HTMLInputElement>(null);
  const [upload, { isLoading: uploading }] = useUploadConversationFilesMutation();

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const next = [...files];
    for (const f of Array.from(list)) {
      const kind = kindOf(f);
      if (!kind) continue;
      if (f.size > MAX_BYTES) {
        toast(t("fileTooBig"));
        continue;
      }
      if (next.filter((x) => kindOf(x) === kind).length >= LIMITS[kind]) {
        toast(t("tooManyFiles"));
        continue;
      }
      next.push(f);
    }
    setFiles(next);
  };

  const send = async () => {
    const body = text.trim();
    if ((!body && !files.length) || uploading) return;
    let urls = { images: [] as string[], videos: [] as string[], pdfs: [] as string[] };
    if (files.length) {
      try {
        urls = await upload({
          images: files.filter((f) => kindOf(f) === "image"),
          videos: files.filter((f) => kindOf(f) === "video"),
          pdfs: files.filter((f) => kindOf(f) === "pdf"),
        }).unwrap();
      } catch (err) {
        toast(errorMessage(err));
        return;
      }
    }
    onSend({ ...target, text: body || undefined, imageUrl: urls.images, videoUrl: urls.videos, pdfUrl: urls.pdfs });
    onTyping(false);
    setText("");
    setFiles([]);
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void send();
      }}
      className="border-t border-border bg-background p-3"
    >
      {files.length > 0 && (
        <ul className="mb-2 flex flex-wrap gap-1.5" aria-label={t("attachments")}>
          {files.map((f, i) => {
            const Icon = kindOf(f) === "image" ? ImageIcon : kindOf(f) === "video" ? Video : FileText;
            return (
              <li key={`${f.name}-${i}`} className="flex items-center gap-1.5 rounded-full border border-border bg-surface py-1 pr-1 pl-2.5 text-caption text-text">
                <Icon className="size-3.5" strokeWidth={1.75} />
                <span className="max-w-32 truncate">{f.name}</span>
                <button
                  type="button"
                  aria-label={t("removeFile", { name: f.name })}
                  onClick={() => setFiles(files.filter((_, j) => j !== i))}
                  className="grid size-5 cursor-pointer place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  <X className="size-3" strokeWidth={2} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <div className="flex items-end gap-2">
        <input
          ref={fileInput}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,application/pdf"
          className="sr-only"
          tabIndex={-1}
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = "";
          }}
        />
        <Button type="button" variant="ghost" size="icon" aria-label={t("attach")} onClick={() => fileInput.current?.click()} disabled={uploading}>
          <Paperclip strokeWidth={1.75} />
        </Button>
        <label htmlFor={`${id}-msg`} className="sr-only">
          {t("composer")}
        </label>
        <textarea
          id={`${id}-msg`}
          value={text}
          rows={1}
          maxLength={MAX_TEXT}
          placeholder={t("composer")}
          onChange={(e) => {
            setText(e.target.value);
            onTyping(e.target.value.length > 0);
          }}
          onBlur={() => onTyping(false)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              void send();
            }
          }}
          className="max-h-36 min-h-11 flex-1 resize-none rounded-[22px] border border-border bg-surface px-4 py-2.5 text-subhead text-text outline-none [field-sizing:content] placeholder:text-text-tertiary focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand-soft"
        />
        <Button type="submit" size="icon" aria-label={t("send")} disabled={uploading || (!text.trim() && !files.length)}>
          {uploading ? <LoaderCircle className="animate-spin" strokeWidth={2} /> : <SendHorizontal strokeWidth={1.75} />}
        </Button>
      </div>
      {uploading && <p role="status" className="mt-1.5 px-12 text-caption text-text-secondary">{t("uploading")}</p>}
    </form>
  );
}
