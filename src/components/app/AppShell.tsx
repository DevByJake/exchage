"use client";

import { LogOut, Menu, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { Container } from "@/components/layout/Container";
import { LanguageSetting } from "@/components/layout/LanguageSwitcher";
import { Logo } from "@/components/layout/Logo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";
import { ListSkeleton } from "@/components/ui/skeleton";
import { appNav, type AppNavKey } from "@/constant/app-navigation";
import { cn } from "@/lib/utils";
import { useLogout } from "@/store/features/auth/use-logout";
import { useAppBadges } from "@/store/features/realtime/use-app-badges";
import { useCurrentUser } from "@/store/features/user/use-current-user";
import { appNavIcons } from "./app-nav-icons";
import { CountBadge, NotificationBell } from "./NotificationBell";

const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const t = useTranslations("app");
  const pathname = usePathname();
  const { unreadMessages, unseenNotifications } = useAppBadges();
  const badge: Partial<Record<AppNavKey, number>> = { messages: unreadMessages, notifications: unseenNotifications };

  return (
    <ul className="space-y-1">
      {appNav.map((item) => {
        const Icon = appNavIcons[item.key];
        const active = isActive(pathname, item.href);
        const count = badge[item.key] ?? 0;
        return (
          <li key={item.key}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-11 items-center gap-3 rounded-md px-3 text-subhead-strong outline-none focus-visible:ring-2 focus-visible:ring-brand",
                active ? "bg-primary text-on-primary" : "text-text-secondary",
              )}
            >
              <Icon className="size-4.5 shrink-0" strokeWidth={1.75} />
              <span className="flex-1">{t(`nav.${item.key}`)}</span>
              {count > 0 && (
                <>
                  <CountBadge count={count} />
                  <span className="sr-only">{t("shell.newCount", { count })}</span>
                </>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function UserCard() {
  const t = useTranslations("app.account");
  const { profile } = useCurrentUser();
  const { logout, isLoggingOut } = useLogout();
  return (
    <div className="relative bolts bolts-sm flex items-center gap-3 rounded-card border border-border bg-surface p-3">
      <UserAvatar name={profile?.name || "?"} src={profile?.profile_image} size="lg" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-subhead-strong text-text">{profile?.name ?? "…"}</p>
        <p className="truncate text-caption text-text-secondary">{profile?.email}</p>
      </div>
      <Button variant="ghost" size="icon" aria-label={t("logout")} disabled={isLoggingOut} onClick={() => void logout()}>
        <LogOut strokeWidth={1.75} />
      </Button>
    </div>
  );
}

function MobileNav() {
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  // Close on navigation (also covers back/forward).
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    if (open) setOpen(false);
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button variant="ghost" size="icon" aria-label={t("common.actions.openMenu")}>
          <Menu strokeWidth={1.5} />
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-scrim duration-300 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed inset-x-0 top-0 z-50 max-h-dvh overflow-y-auto rounded-b-xl border-b border-border bg-background pb-6 duration-300 ease-smooth data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:slide-out-to-top-4 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-top-4">
          <Container className="flex h-16 items-center justify-between">
            <Dialog.Title asChild>
              <span>
                <Logo />
              </span>
            </Dialog.Title>
            <Dialog.Close asChild>
              <Button variant="ghost" size="icon" aria-label={t("common.actions.closeMenu")}>
                <X strokeWidth={1.5} />
              </Button>
            </Dialog.Close>
          </Container>
          <Dialog.Description className="sr-only">{t("app.shell.navigation")}</Dialog.Description>
          <Container>
            <nav aria-label={t("common.nav.app")}>
              <NavList onNavigate={() => setOpen(false)} />
            </nav>
            <div className="mt-5 flex items-center justify-between">
              <span className="text-subhead text-text-secondary">{t("common.theme.label")}</span>
              <ThemeToggle />
            </div>
            <LanguageSetting className="mt-4" labelClassName="text-subhead text-text-secondary" />
            <div className="mt-5">
              <UserCard />
            </div>
          </Container>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/**
 * Signed-in app frame (MASTER.md §5c). Renders the page only once the session
 * is confirmed; a failed restore (stale cookie) goes to login with `?next=`.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  const t = useTranslations("common");
  const { status } = useCurrentUser();
  const router = useRouter();
  const pathname = usePathname();
  /** Messages is a two-pane inbox that fills the viewport. */
  const fullBleed = isActive(pathname, "/messages");

  useEffect(() => {
    if (status === "guest") router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [status, router, pathname]);

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[264px_1fr]">
      {/* desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-border bg-background p-4 lg:flex">
        <div className="flex h-12 items-center px-2">
          <Logo />
        </div>
        <nav aria-label={t("nav.app")} className="mt-6 flex-1 overflow-y-auto">
          <NavList />
        </nav>
        <div className="mt-4 flex items-center justify-between px-1 pb-3">
          <span className="font-mono text-micro text-text-tertiary uppercase">{t("theme.label")}</span>
          <ThemeToggle />
        </div>
        <LanguageSetting className="px-1 pb-3" labelClassName="font-mono text-micro text-text-tertiary uppercase" />
        <UserCard />
      </aside>

      <div className="flex min-w-0 flex-col">
        {/* mobile top bar */}
        <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md lg:hidden">
          <Container className="flex h-16 items-center justify-between">
            <Logo />
            <div className="flex items-center gap-1">
              <NotificationBell />
              <MobileNav />
            </div>
          </Container>
        </header>

        <main id="main" className={cn("flex-1", fullBleed ? "min-h-0" : "px-5 py-8 md:px-8 lg:px-10 lg:py-10")}>
          <div className={cn("w-full", !fullBleed && "mx-auto max-w-5xl")}>
            {status === "authenticated" ? children : <ListSkeleton rows={4} />}
          </div>
        </main>
      </div>
    </div>
  );
}
