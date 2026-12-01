"use client";

import { MotionConfig } from "motion/react";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";

import { TabAwayTitle } from "@/components/shared/TabAwayTitle";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <MotionConfig reducedMotion="user">
        {children}
        <TabAwayTitle />
        <Toaster
          position="bottom-center"
          toastOptions={{
            unstyled: true,
            classNames: {
              toast:
                "flex items-center gap-2 rounded-full bg-surface-inverse px-5 py-3 text-callout text-on-primary",
            },
          }}
        />
      </MotionConfig>
    </ThemeProvider>
  );
}
