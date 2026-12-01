"use client";

import { motion } from "motion/react";

import { duration, ease, fadeUp } from "@/lib/motion";

type RevealProps = {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  /** "view" = when scrolled into view (default); "mount" = immediately (hero entrance). */
  trigger?: "view" | "mount";
  as?: "div" | "li" | "p" | "span";
};

/** Fade + 24px rise, once (MASTER.md §2 Motion). */
export function Reveal({ children, delay = 0, className, trigger = "view", as = "div" }: RevealProps) {
  const Comp = motion[as];
  const when =
    trigger === "mount"
      ? { animate: "visible" as const }
      : { whileInView: "visible" as const, viewport: { once: true, margin: "0px 0px -80px 0px" } };

  return (
    <Comp
      className={className}
      variants={fadeUp}
      initial="hidden"
      {...when}
      transition={{ duration: duration.reveal, ease: ease.smooth, delay }}
    >
      {children}
    </Comp>
  );
}
