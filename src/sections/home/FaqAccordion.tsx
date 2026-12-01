"use client";

import { Plus } from "lucide-react";
import { Accordion } from "radix-ui";

import type { FaqItem } from "@/lib/server/public-content";

/** Blueprint-style accordion: single, collapsible, first item open (MASTER.md §5 #10). */
export function FaqAccordion({ items }: { items: FaqItem[] }) {
  return (
    <Accordion.Root type="single" collapsible defaultValue="q-0" className="space-y-3">
      {items.map((item, i) => (
        <Accordion.Item
          key={item.q}
          value={`q-${i}`}
          className="relative bolts bolts-sm overflow-hidden rounded-card border border-border bg-surface transition-[border-color] duration-200 data-[state=open]:border-text"
        >
          <Accordion.Header asChild>
            <h3>
              <Accordion.Trigger className="group flex w-full cursor-pointer items-start gap-4 px-5 py-5 text-left outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-inset sm:px-6">
                <span className="w-10 shrink-0 pt-1 font-mono text-micro text-text-tertiary uppercase">
                  Q-{String(i + 1).padStart(2, "0")}
                </span>
                <span className="min-w-0 flex-1 text-title3 text-text">{item.q}</span>
                <span
                  aria-hidden="true"
                  className="grid size-7 shrink-0 place-items-center rounded-sm border border-border text-text transition-[background-color,border-color,color] duration-200 group-data-[state=open]:border-primary group-data-[state=open]:bg-primary group-data-[state=open]:text-on-primary"
                >
                  <Plus className="size-4 transition-transform duration-200 ease-standard group-data-[state=open]:rotate-45" strokeWidth={2} />
                </span>
              </Accordion.Trigger>
            </h3>
          </Accordion.Header>
          <Accordion.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
            <p className="pr-5 pb-6 pl-[76px] text-body whitespace-pre-line text-text-secondary sm:pr-16 sm:pl-[80px]">{item.a}</p>
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
