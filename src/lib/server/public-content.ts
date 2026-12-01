import { getTranslations } from "next-intl/server";
import sanitizeHtml from "sanitize-html";

import type { Locale } from "@/i18n/routing";
import { backendRequest } from "./backend";

/**
 * Public, crawlable content fetched server-side with ISR (MASTER.md §4c).
 * Every function falls back to local copy so the page never renders empty.
 */

export type FaqItem = { q: string; a: string };

type ApiFaq = { _id: string; question?: string; answer?: string };

/** Revalidate public content hourly. */
const PUBLIC_CONTENT_REVALIDATE_SECONDS = 3600;

/** Admin-editor content may contain HTML; we render plain text only (no dangerouslySetInnerHTML). */
function toPlainText(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Order of the local FAQ (`home.faq.items.<id>`). */
const FAQ_IDS = ["free", "ai", "decline", "noShow", "time", "inPerson", "courier", "banned", "region"] as const;

/**
 * Admin FAQ when the backend has one (shown as written: admin content isn't
 * translated), else our own FAQ in the page's language.
 */
export async function getFaqItems(locale: Locale): Promise<FaqItem[]> {
  const t = await getTranslations({ locale, namespace: "home.faq.items" });
  const fallback: FaqItem[] = FAQ_IDS.map((id) => ({ q: t(`${id}.q`), a: t(`${id}.a`) }));
  const result = await backendRequest<ApiFaq[]>("/manage/get-faq", { revalidate: PUBLIC_CONTENT_REVALIDATE_SECONDS });
  if (!result.ok || !Array.isArray(result.body.data)) return fallback;

  const items = result.body.data
    .map((f) => ({ q: toPlainText(f.question ?? ""), a: toPlainText(f.answer ?? "") }))
    .filter((f) => f.q && f.a);

  return items.length > 0 ? items : fallback;
}

/** Admin rich-text pages (about, terms, privacy, partners). */
export type ContentPageKey = "about" | "terms" | "privacy" | "partners";

const CONTENT_ENDPOINTS: Record<ContentPageKey, string> = {
  about: "/manage/get-about-us",
  terms: "/manage/get-terms-conditions",
  privacy: "/manage/get-privacy-policy",
  partners: "/manage/get-partner",
};

/**
 * Allow-list for admin HTML: structure and inline formatting only. No styles,
 * classes, images, iframes or scripts; links are forced to safe schemes and
 * open external targets with `noopener`.
 */
const SANITIZE: sanitizeHtml.IOptions = {
  allowedTags: ["h2", "h3", "h4", "p", "br", "hr", "ul", "ol", "li", "strong", "b", "em", "i", "u", "a", "blockquote", "table", "thead", "tbody", "tr", "th", "td"],
  allowedAttributes: { a: ["href", "title"] },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  // Headings in admin content sit under the page's own h1.
  transformTags: {
    h1: "h2",
    a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer nofollow" }),
  },
  allowedSchemesAppliedToAttributes: ["href"],
  disallowedTagsMode: "discard",
};

/** Sanitised HTML for a content page, or `null` when the admin hasn't written it (or the API is down). */
export async function getContentPage(key: ContentPageKey): Promise<string | null> {
  const result = await backendRequest<{ _id: string; description?: string } | null>(CONTENT_ENDPOINTS[key], {
    revalidate: PUBLIC_CONTENT_REVALIDATE_SECONDS,
  });
  const raw = result.ok ? result.body.data?.description : undefined;
  if (!raw) return null;
  const clean = sanitizeHtml(raw, SANITIZE).trim();
  return toPlainText(clean) ? clean : null;
}

export type ContactInfo = { email?: string; phone?: string };

export async function getContactInfo(): Promise<ContactInfo | null> {
  const result = await backendRequest<{ email?: string; phone_number?: string } | null>("/manage/get-contact-us", {
    revalidate: PUBLIC_CONTENT_REVALIDATE_SECONDS,
  });
  const data = result.ok ? result.body.data : null;
  if (!data || (!data.email && !data.phone_number)) return null;
  return { email: data.email, phone: data.phone_number };
}
