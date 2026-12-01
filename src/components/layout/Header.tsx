"use client";

import { ArrowRight, Menu, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Dialog } from "radix-ui";
import { useEffect, useState } from "react";

import { Link } from "@/i18n/navigation";
import { HeaderAuthActions, MobileAuthActions } from "@/components/auth/HeaderAuthActions";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Container } from "./Container";
import { Logo } from "./Logo";
import { LanguageSetting, LanguageSwitcher } from "./LanguageSwitcher";
import { ThemeToggle } from "./ThemeToggle";

/** Landing sections in page order (MASTER.md §5); labels from `layout.nav`. */
const mainNav = [
  { key: "marketplace", href: "/#marketplace" },
  { key: "howItWorks", href: "/#how-it-works" },
  { key: "community", href: "/#community" },
  { key: "trust", href: "/#trust" },
  { key: "faq", href: "/#faq" },
] as const;

export function Header() {
  const t = useTranslations("layout");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md transition-colors duration-300 ease-standard",
        scrolled ? "border-border" : "border-transparent",
      )}
    >
      <Container className="grid h-16 grid-cols-[1fr_auto] items-center gap-4 lg:grid-cols-[1fr_auto_1fr]">
        <Logo />

        <nav aria-label={t("header.mainNav")} className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {mainNav.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="rounded-full px-3.5 py-2 text-subhead-strong text-text-secondary transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  {t(`nav.${link.key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center justify-end gap-1.5">
          <LanguageSwitcher className="hidden sm:inline-flex" />
          <HeaderAuthActions />
          <MobileMenu />
        </div>
      </Container>
    </header>
  );
}

/** Full-width top panel: fades in and slides down (MASTER.md §2 Patterns). */
function MobileMenu() {
  const t = useTranslations("layout");
  const tc = useTranslations("common.actions");
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden" aria-label={tc("openMenu")}>
          <Menu strokeWidth={1.5} />
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-scrim duration-300 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed inset-x-0 top-0 z-50 max-h-dvh overflow-y-auto rounded-b-xl border-b border-border bg-background duration-300 ease-smooth data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:slide-out-to-top-4 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-top-4">
          <Container className="flex h-16 items-center justify-between">
            <Dialog.Title asChild>
              <span>
                <Logo />
              </span>
            </Dialog.Title>
            <Dialog.Close asChild>
              <Button variant="ghost" size="icon" aria-label={tc("closeMenu")}>
                <X strokeWidth={1.5} />
              </Button>
            </Dialog.Close>
          </Container>
          <Dialog.Description className="sr-only">{t("header.siteNav")}</Dialog.Description>

          <Container className="pb-6">
            <nav aria-label={t("header.mobileNav")}>
              <ul className="divide-y divide-border border-y border-border">
                {mainNav.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={close}
                      className="flex h-14 items-center justify-between text-title3 text-text outline-none focus-visible:text-brand"
                    >
                      {t(`nav.${link.key}`)}
                      <ArrowRight className="size-4 text-text-tertiary" strokeWidth={1.5} />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="mt-5 flex items-center justify-between">
              <span className="text-subhead text-text-secondary">{t("header.appearance")}</span>
              <ThemeToggle />
            </div>
            <LanguageSetting className="mt-4" labelClassName="text-subhead text-text-secondary" />

            <MobileAuthActions onNavigate={close} />
          </Container>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
