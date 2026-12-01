import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { MessagesView } from "@/components/messages/MessagesView";
import type { Locale } from "@/i18n/routing";
import { firstParam, type SearchParams } from "@/lib/search-params";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<SearchParams> };

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "messages" });
  return { title: t("metaTitle") };
}

const OBJECT_ID = /^[a-f\d]{24}$/i;

export default async function MessagesPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const query = await searchParams;
  const c = firstParam(query.c);
  const user = firstParam(query.user);
  return (
    <MessagesView
      conversationId={c && OBJECT_ID.test(c) ? c : undefined}
      userId={user && OBJECT_ID.test(user) ? user : undefined}
    />
  );
}
