import { cn } from "@/lib/utils";

/** [kind, text]: id = identifier, m = method, s = string/value, p = punctuation. */
export type CodeToken = readonly ["id" | "m" | "s" | "p", string];
export type CodeLine = readonly CodeToken[];

const tokenClass = { id: "text-text", m: "text-brand", s: "text-success-text", p: "text-text-tertiary" } as const;

/** Short illustrative code lines (MASTER.md §2 "Blueprint system"). */
export function CodeBlock({ lines, start = 1, className }: { lines: readonly CodeLine[]; start?: number; className?: string }) {
  return (
    <div aria-hidden="true" className={cn("overflow-hidden rounded-[14px] border border-border bg-surface px-3 py-2.5", className)}>
      <ol className="font-mono text-code">
        {lines.map((line, i) => (
          <li key={i} className="flex gap-3">
            <span className="w-3 shrink-0 text-right text-text-tertiary tabular-nums">{start + i}</span>
            <span className="min-w-0 flex-1 truncate">
              {line.map(([kind, text], k) => (
                <span key={k} className={tokenClass[kind]}>
                  {text}
                </span>
              ))}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
