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
  className,
}: {
  children: React.ReactNode;
  size?: "question" | "intro";
  className?: string;
}) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);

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
