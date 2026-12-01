import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";
import { Container } from "./Container";

const sectionVariants = cva("scroll-mt-20 py-20 md:py-28 lg:py-32", {
  variants: {
    tone: {
      default: "bg-background",
      surface: "border-y border-border bg-surface",
      dark: "dark bg-surface-dark text-text",
    },
  },
  defaultVariants: { tone: "default" },
});

type SectionProps = React.ComponentProps<"section"> &
  VariantProps<typeof sectionVariants> & {
    containerClassName?: string;
  };

/** Every landing section: vertical rhythm + background + Container. `dark` flips all tokens inside. */
export function Section({ tone, className, containerClassName, children, ...props }: SectionProps) {
  return (
    <section className={cn(sectionVariants({ tone }), className)} {...props}>
      <Container className={containerClassName}>{children}</Container>
    </section>
  );
}
