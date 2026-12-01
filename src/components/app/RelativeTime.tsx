"use client";

import { useEffect, useState } from "react";

import { useFormat } from "@/hooks/use-format";

const TICK_MS = 60_000;

/** "5 minutes ago" in the current language, kept fresh (one interval per instance, cleared on unmount). */
export function RelativeTime({ date, className }: { date: string; className?: string }) {
  const f = useFormat();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), TICK_MS);
    return () => window.clearInterval(id);
  }, []);

  return (
    <time dateTime={date} title={f.dateTime(date)} className={className} suppressHydrationWarning>
      {f.relative(date, now)}
    </time>
  );
}
