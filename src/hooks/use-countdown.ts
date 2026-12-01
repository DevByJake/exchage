"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Seconds-left countdown (e.g. "Resend code in 42s"). The interval only runs
 * while counting and is always cleared, so nothing leaks on unmount.
 */
export function useCountdown(initialSeconds = 0) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const isRunning = secondsLeft > 0;

  // One interval per run (not per tick); cleared when it reaches 0 or on unmount.
  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [isRunning]);

  const start = useCallback((seconds: number) => setSecondsLeft(seconds), []);

  return { secondsLeft, isRunning, start };
}
