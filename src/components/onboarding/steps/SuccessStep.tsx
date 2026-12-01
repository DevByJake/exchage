import Link from "next/link";
import { Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { successStep } from "@/constant/onboarding-content";
import { StepTitle } from "../StepTitle";

export function SuccessStep({ name }: { name: string }) {
  const firstName = name.split(" ")[0] || name;

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center py-10 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-success text-on-primary">
        <Check className="size-8" strokeWidth={2.5} />
      </span>
      <StepTitle size="intro" className="mt-8">
        {successStep.title(firstName)}
      </StepTitle>
      <p className="mt-5 text-body text-text-secondary md:text-[17px]">{successStep.body}</p>
      <Button asChild className="mt-10">
        <Link href="/">{successStep.cta}</Link>
      </Button>
    </div>
  );
}
