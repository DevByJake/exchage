"use client";

import { useTranslations } from "next-intl";
import { useMemo } from "react";

import type { PreviewCopy, TitleFallbacks } from "@/store/features/chat/chat-utils";

/** Translated fallbacks for chat-utils' `conversationTitle` and `lastMessagePreview` (stable per language). */
export function useChatCopy(): { titles: TitleFallbacks; preview: PreviewCopy } {
  const t = useTranslations("messages");
  return useMemo(
    () => ({
      titles: { direct: t("fallbackTitle.direct"), bond: t("fallbackTitle.bond"), group: t("fallbackTitle.group") },
      preview: {
        none: t("preview.none"),
        deleted: t("preview.deleted"),
        photo: t("preview.photo"),
        video: t("preview.video"),
        pdf: t("preview.pdf"),
        you: (text: string) => t("preview.you", { text }),
      },
    }),
    [t],
  );
}
