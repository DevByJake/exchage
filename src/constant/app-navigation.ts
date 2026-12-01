// Signed-in app navigation (MASTER.md §5c). Order matters: it's the sidebar order.
// Labels are `app.nav.<key>` in messages (MASTER.md §4d).

export type AppNavKey = "dashboard" | "requests" | "bonds" | "messages" | "notifications" | "saved" | "profile" | "settings";

export const appNav: readonly { key: AppNavKey; href: string }[] = [
  { key: "dashboard", href: "/dashboard" },
  { key: "requests", href: "/requests" },
  { key: "bonds", href: "/bonds" },
  { key: "messages", href: "/messages" },
  { key: "notifications", href: "/notifications" },
  { key: "saved", href: "/saved" },
  { key: "profile", href: "/profile" },
  { key: "settings", href: "/settings" },
] as const;

export const appLinks = {
  dashboard: "/dashboard",
  newRequest: "/requests/new",
  request: (id: string) => `/requests/${id}`,
  bond: (id: string) => `/bonds/${id}`,
  messages: "/messages",
  conversation: (id: string) => `/messages?c=${id}`,
  directMessage: (profileId: string) => `/messages?user=${profileId}`,
  user: (profileId: string) => `/users/${profileId}`,
  notifications: "/notifications",
} as const;
