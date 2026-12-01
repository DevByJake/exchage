"use client";

import { LogOut } from "lucide-react";
import { useTranslations } from "next-intl";
import { DropdownMenu } from "radix-ui";

import { Link } from "@/i18n/navigation";
import { appNavIcons } from "@/components/app/app-nav-icons";
import { CountBadge } from "@/components/app/NotificationBell";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { appNav } from "@/constant/app-navigation";
import { useAppBadges } from "@/store/features/realtime/use-app-badges";
import { useLogout } from "@/store/features/auth/use-logout";
import type { Profile } from "@/store/features/user/user-types";

const itemClass =
  "flex h-11 cursor-pointer items-center gap-2.5 rounded-md px-2.5 text-subhead-strong text-text outline-none data-[disabled]:opacity-50 data-[highlighted]:bg-surface-muted";

/**
 * Signed-in account menu. Loaded lazily from the header (next/dynamic), so
 * guests never download the dropdown code.
 */
export function UserMenu({ profile }: { profile: Profile | undefined }) {
  const t = useTranslations("app");
  const { logout, isLoggingOut } = useLogout();
  const name = profile?.name ?? "";
  const firstName = name.split(" ")[0];
  const { unreadMessages } = useAppBadges();

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        aria-label={t("account.openMenu")}
        className="flex h-11 cursor-pointer items-center gap-2 rounded-full border border-border bg-surface py-1 pr-4 pl-1 outline-none focus-visible:ring-2 focus-visible:ring-brand active:scale-[0.98] data-[state=open]:border-text"
      >
        <UserAvatar
          name={name || "?"}
          src={profile?.profile_image}
          size="md"
          className="rounded-full"
        />
        <span className="max-w-32 truncate text-subhead-strong text-text">
          {firstName || "…"}
        </span>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="relative bolts bolts-sm z-50 w-64 rounded-card border border-border bg-surface p-1.5 duration-200 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-top-1"
        >
          <div className="flex items-center gap-3 px-2.5 py-2.5">
            <UserAvatar
              name={name || "?"}
              src={profile?.profile_image}
              size="lg"
            />
            <div className="min-w-0">
              <p className="truncate text-subhead-strong text-text">{name}</p>
              <p className="truncate text-caption text-text-secondary">
                {profile?.email}
              </p>
            </div>
          </div>
          <DropdownMenu.Separator className="my-1 h-px bg-border" />
          {appNav
            .filter((item) => item.key !== "notifications")
            .map((item) => {
              const Icon = appNavIcons[item.key];
              return (
                <DropdownMenu.Item key={item.key} asChild className={itemClass}>
                  <Link href={item.href}>
                    <Icon className="size-4" strokeWidth={1.75} />
                    <span className="flex-1">{t(`nav.${item.key}`)}</span>
                    {item.key === "messages" && unreadMessages > 0 && (
                      <CountBadge count={unreadMessages} />
                    )}
                  </Link>
                </DropdownMenu.Item>
              );
            })}
          <DropdownMenu.Separator className="my-1 h-px bg-border" />
          <DropdownMenu.Item
            disabled={isLoggingOut}
            onSelect={(e) => {
              e.preventDefault();
              void logout();
            }}
            className={itemClass}
          >
            <LogOut className="size-4" strokeWidth={1.75} />
            {t("account.logout")}
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
