"use client";

import dynamic from "next/dynamic";
import { LogOut } from "lucide-react";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import { appNavIcons } from "@/components/app/app-nav-icons";
import { NotificationBell } from "@/components/app/NotificationBell";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";
import { appLinks, appNav } from "@/constant/app-navigation";
import { authLinks } from "@/constant/navigation";
import { cn } from "@/lib/utils";
import { useLogout } from "@/store/features/auth/use-logout";
import { useCurrentUser } from "@/store/features/user/use-current-user";

/** Reserves the space while the session is unknown, so nothing jumps or flashes. */
function Placeholder({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cn("block h-11", className)} />;
}

// Code-split: only signed-in users download the dropdown menu.
const UserMenu = dynamic(() => import("./UserMenu").then((m) => m.UserMenu), {
  ssr: false,
  loading: () => <Placeholder className="w-36" />,
});

/** Header actions: Log in / Sign up for guests; bell, Dashboard and the account menu when signed in. */
export function HeaderAuthActions() {
  const { status, profile } = useCurrentUser();
  const t = useTranslations();

  if (status === "unknown")
    return <Placeholder className="hidden w-44 sm:block" />;
  if (status === "authenticated") {
    return (
      <>
        <NotificationBell />
        <Button asChild size="sm" className="hidden md:inline-flex">
          <Link href={appLinks.dashboard}>{t("app.account.dashboard")}</Link>
        </Button>
        <div className="hidden sm:block">
          <UserMenu profile={profile} />
        </div>
      </>
    );
  }
  return (
    <>
      <Button
        asChild
        variant="ghost"
        size="sm"
        className="hidden sm:inline-flex"
      >
        <Link href={authLinks.login}>{t("auth.labels.login")}</Link>
      </Button>
      <Button asChild size="sm" className="hidden sm:inline-flex">
        <Link href={authLinks.signup}>{t("auth.labels.signup")}</Link>
      </Button>
    </>
  );
}

/** Mobile menu footer: auth buttons for guests, the profile + Log out when signed in. */
export function MobileAuthActions({ onNavigate }: { onNavigate: () => void }) {
  const { status, profile } = useCurrentUser();
  const { logout, isLoggingOut } = useLogout();
  const t = useTranslations();

  if (status === "unknown") return <Placeholder className="mt-6" />;

  if (status === "authenticated") {
    return (
      <>
        <ul className="mt-6 grid grid-cols-2 gap-2">
          {appNav.map((item) => {
            const Icon = appNavIcons[item.key];
            return (
              <li key={item.key}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  className="flex h-12 items-center gap-2.5 rounded-md border border-border bg-surface px-3 text-subhead-strong text-text outline-none focus-visible:ring-2 focus-visible:ring-brand active:scale-[0.98]"
                >
                  <Icon className="size-4 shrink-0" strokeWidth={1.75} />
                  {t(`app.nav.${item.key}`)}
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="relative bolts bolts-sm mt-4 flex items-center gap-3 rounded-card border border-border bg-surface p-3">
          <UserAvatar
            name={profile?.name || "?"}
            src={profile?.profile_image}
            size="lg"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-subhead-strong text-text">
              {profile?.name}
            </p>
            <p className="truncate text-caption text-text-secondary">
              {profile?.email}
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            disabled={isLoggingOut}
            onClick={async () => {
              await logout();
              onNavigate();
            }}
          >
            <LogOut strokeWidth={1.75} />
            {t("app.account.logout")}
          </Button>
        </div>
      </>
    );
  }

  return (
    <div className="mt-6 grid grid-cols-2 gap-3">
      <Button asChild variant="secondary" block>
        <Link href={authLinks.login} onClick={onNavigate}>
          {t("auth.labels.login")}
        </Link>
      </Button>
      <Button asChild block>
        <Link href={authLinks.signup} onClick={onNavigate}>
          {t("auth.labels.signup")}
        </Link>
      </Button>
    </div>
  );
}
