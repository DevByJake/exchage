"use client";

import { useEffect } from "react";

import { site } from "@/constant/site";

/**
 * While the user is on another tab, the title invites them back; the real title
 * is restored when they return (MASTER.md §4b). Renders nothing.
 */
export function TabAwayTitle() {
  useEffect(() => {
    let saved: string | null = null;

    const onVisibility = () => {
      if (document.hidden) {
        saved = document.title;
        document.title = site.tabAwayTitle;
      } else if (saved !== null) {
        // Only restore if nothing else changed the title while we were away.
        if (document.title === site.tabAwayTitle) document.title = saved;
        saved = null;
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      if (saved !== null && document.title === site.tabAwayTitle) document.title = saved;
    };
  }, []);

  return null;
}
