import { useLocale, useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import { socialIcons } from "@/components/shared/brand-icons";
import { socialLinks } from "@/constant/navigation";
import { site } from "@/constant/site";
import { intlLocale } from "@/i18n/routing";
import { Container } from "./Container";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

type GroupKey = "product" | "company" | "support" | "legal";
type LinkKey = "howItWorks" | "marketplace" | "chains" | "trust" | "about" | "partners" | "faq" | "contact" | "terms" | "privacy";

/** Footer columns: labels from `layout.footer.*`, order and targets here. Only pages that exist. */
const footerNav: { group: GroupKey; links: { key: LinkKey; href: string }[] }[] = [
  {
    group: "product",
    links: [
      { key: "howItWorks", href: "/#how-it-works" },
      { key: "marketplace", href: "/#marketplace" },
      { key: "chains", href: "/#chains" },
      { key: "trust", href: "/#trust" },
    ],
  },
  {
    group: "company",
    links: [
      { key: "about", href: "/about" },
      { key: "partners", href: "/partners" },
    ],
  },
  {
    group: "support",
    links: [
      { key: "faq", href: "/#faq" },
      { key: "contact", href: "/contact" },
    ],
  },
  {
    group: "legal",
    links: [
      { key: "terms", href: "/terms" },
      { key: "privacy", href: "/privacy" },
    ],
  },
];

export function Footer() {
  const t = useTranslations("layout.footer");
  const tSite = useTranslations("site");
  const locale = useLocale();
  const year = new Intl.NumberFormat(intlLocale[locale], { useGrouping: false }).format(new Date().getFullYear());

  return (
    <footer className="mt-16 border-t border-border bg-background pt-14 pb-10 md:mt-20">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[1.2fr_2fr]">
          <div className="max-w-xs">
            <Logo />
            <p className="mt-4 text-subhead text-text-secondary">{tSite("tagline")}</p>
            <a
              href={`mailto:${site.email}`}
              className="mt-4 inline-block text-subhead text-text underline-offset-4 transition-colors duration-200"
            >
              {site.email}
            </a>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {footerNav.map(({ group, links }) => (
              <div key={group}>
                <h2 className="font-mono text-micro text-text-tertiary uppercase">{t(`groups.${group}`)}</h2>
                <ul className="mt-4 space-y-2.5">
                  {links.map((link) => (
                    <li key={link.key}>
                      <Link href={link.href} className="text-subhead text-text-secondary transition-colors duration-200">
                        {t(`links.${link.key}`)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16 flex flex-col-reverse items-start justify-between gap-6 border-t border-border pt-6 sm:flex-row sm:items-center">
          <p className="text-caption text-text-tertiary">{t("rights", { year, name: site.name })}</p>
          <div className="flex items-center gap-3">
            <ul className="flex items-center">
              {/* Brand names (Facebook, Instagram…) are not translated. */}
              {socialLinks.map(({ label, href, icon }) => {
                const Icon = socialIcons[icon];
                return (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={label}
                      className="grid size-11 place-items-center rounded-full text-text-tertiary transition-colors duration-200"
                    >
                      <Icon className="size-4" />
                    </a>
                  </li>
                );
              })}
            </ul>
            <ThemeToggle />
          </div>
        </div>
      </Container>
    </footer>
  );
}
