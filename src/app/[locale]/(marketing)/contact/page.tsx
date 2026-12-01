import { Mail, Phone } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { ContactForm } from "@/components/contact/ContactForm";
import { Container } from "@/components/layout/Container";
import { site } from "@/constant/site";
import type { Locale } from "@/i18n/routing";
import { getContactInfo } from "@/lib/server/public-content";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 3600;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "contact" });
  return pageMetadata({ title: t("title"), description: t("body"), path: "/contact", locale: locale as Locale });
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const copy = await getTranslations("contact");
  // Admin-managed details, falling back to the site email.
  const info = (await getContactInfo()) ?? { email: site.email };

  return (
    <Container className="grid gap-12 py-16 md:py-24 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
      <header>
        <p className="flex items-center gap-2 font-mono text-micro text-text-tertiary uppercase">
          <span aria-hidden="true" className="size-1.5 bg-text" />
          {copy("eyebrow")}
        </p>
        <h1 className="mt-4 text-display text-balance text-text">{copy("title")}</h1>
        <p className="mt-5 max-w-md text-body text-pretty text-text-secondary">{copy("body")}</p>

        <dl className="mt-10 divide-y divide-border border-y border-border">
          {info.email && (
            <div className="flex items-center gap-4 py-4">
              <Mail className="size-4.5 shrink-0 text-text-tertiary" strokeWidth={1.75} />
              <dt className="sr-only">{copy("email")}</dt>
              <dd>
                <a href={`mailto:${info.email}`} className="text-body-strong text-brand outline-none focus-visible:underline">
                  {info.email}
                </a>
              </dd>
            </div>
          )}
          {info.phone && (
            <div className="flex items-center gap-4 py-4">
              <Phone className="size-4.5 shrink-0 text-text-tertiary" strokeWidth={1.75} />
              <dt className="sr-only">{copy("phone")}</dt>
              <dd>
                <a href={`tel:${info.phone.replace(/\s+/g, "")}`} className="text-body-strong text-brand outline-none focus-visible:underline">
                  {info.phone}
                </a>
              </dd>
            </div>
          )}
        </dl>
      </header>

      <ContactForm />
    </Container>
  );
}
