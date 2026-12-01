"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

/**
 * The single <h1> of the visible step. It takes focus when the step mounts, so
 * screen-reader and keyboard users land on the new step after Next/Back.
 */
export function StepTitle({
  children,
  size = "question",
  focusOnMount = true,
  className,
}: {
  children: React.ReactNode;
  size?: "question" | "intro";
  /** Off when a field on the step should take focus instead (e.g. the code input). */
  focusOnMount?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (focusOnMount) ref.current?.focus({ preventScroll: true });
  }, [focusOnMount]);

  return (
    <h1
      ref={ref}
      tabIndex={-1}
      className={cn(
        "text-balance text-text outline-none",
        size === "intro" ? "text-display" : "text-headline",
        className,
      )}
    >
      {children}
    </h1>
  );
}
