import type { Metadata } from "next";

import { AppShell } from "@/components/app/AppShell";

/** Signed-in app (MASTER.md §5c): private, never indexed. */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AppLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <AppShell>{children}</AppShell>;
}
