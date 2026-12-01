import { FileText } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import { EmptyState } from "@/components/app/StateViews";
import { Container } from "@/components/layout/Container";
import { buttonVariants } from "@/components/ui/button";
import type { Locale } from "@/i18n/routing";
import { getContentPage, type ContentPageKey } from "@/lib/server/public-content";
import { pageMetadata } from "@/lib/seo";

/** Unprefixed paths of the admin pages (for metadata and the sitemap). */
export const contentPagePaths: Record<ContentPageKey, string> = {
  about: "/about",
  partners: "/partners",
  terms: "/terms",
  privacy: "/privacy",
};

/**
 * Server-rendered admin page (ISR 1h). The frame (eyebrow, title, intro, empty
 * state) is translated; the body is admin HTML, sanitised with an allow-list in
 * `getContentPage`, which is what makes `dangerouslySetInnerHTML` safe here.
 */
export async function ContentPage({ page }: { page: ContentPageKey }) {
  const t = await getTranslations("content");
  const html = await getContentPage(page);

  return (
    <Container className="py-16 md:py-24">
      <header className="max-w-3xl">
        <p className="flex items-center gap-2 font-mono text-micro text-text-tertiary uppercase">
          <span aria-hidden="true" className="size-1.5 bg-text" />
          {t(`pages.${page}.eyebrow`)}
        </p>
        <h1 className="mt-4 text-display text-balance text-text">{t(`pages.${page}.title`)}</h1>
        <p className="mt-5 max-w-xl text-body text-pretty text-text-secondary">{t(`pages.${page}.description`)}</p>
      </header>

      <div className="mt-12 border-t border-border pt-12 md:mt-16 md:pt-16">
        {html ? (
          <article className="prose-content" dangerouslySetInnerHTML={{ __html: html }} />
        ) : (
          <EmptyState
            icon={FileText}
            title={t("empty.title")}
            hint={t("empty.hint")}
            className="max-w-2xl"
            action={
              <Link href="/contact" className={buttonVariants({ variant: "secondary", size: "sm" })}>
                {t("empty.cta")}
              </Link>
            }
          />
        )}
      </div>
    </Container>
  );
}

/** Shared `generateMetadata` body for the four admin pages. */
export async function contentPageMetadata(page: ContentPageKey, locale: Locale) {
  const t = await getTranslations({ locale, namespace: "content" });
  return pageMetadata({
    title: t(`pages.${page}.title`),
    description: t(`pages.${page}.description`),
    path: contentPagePaths[page],
    locale,
  });
}
