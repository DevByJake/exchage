import { cn } from "@/lib/utils";

/** Max 1440px with MASTER.md gutters (20 mobile / 32 from md). */
export function Container({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("mx-auto w-full max-w-[1440px] px-5 md:px-8", className)} {...props} />;
}
