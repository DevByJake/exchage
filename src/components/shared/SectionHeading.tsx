import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  body?: string;
  align?: "left" | "center";
  className?: string;
  id?: string;
};

export function SectionHeading({ eyebrow, title, body, align = "left", className, id }: SectionHeadingProps) {
  return (
    <div className={cn("max-w-3xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && (
        <p className={cn("flex items-center gap-2 font-mono text-micro text-text-tertiary uppercase", align === "center" && "justify-center")}>
          <span aria-hidden="true" className="size-1.5 bg-text" />
          {eyebrow}
        </p>
      )}
      <h2 id={id} className="mt-4 text-display text-balance text-text">
        {title}
      </h2>
      {body && <p className="mt-5 max-w-xl text-body text-pretty text-text-secondary md:text-[17px]">{body}</p>}
    </div>
  );
}
