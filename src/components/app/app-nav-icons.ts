import { Bell, BookmarkCheck, Gauge, Link2, ListChecks, MessagesSquare, Settings, UserRound, type LucideIcon } from "lucide-react";

import type { AppNavKey } from "@/constant/app-navigation";

/** One icon per app section, shared by the sidebar and the marketing account menu. */
export const appNavIcons: Record<AppNavKey, LucideIcon> = {
  dashboard: Gauge,
  requests: ListChecks,
  bonds: Link2,
  messages: MessagesSquare,
  notifications: Bell,
  saved: BookmarkCheck,
  profile: UserRound,
  settings: Settings,
};
