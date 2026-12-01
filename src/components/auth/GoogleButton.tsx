"use client";

import { toast } from "sonner";

import { GoogleIcon } from "@/components/shared/brand-icons";
import { Button } from "@/components/ui/button";
import { accountStep } from "@/constant/onboarding-content";

/** UI only for now (MASTER.md §3): explains that Google sign-in is coming. */
export function GoogleButton() {
  return (
    <Button type="button" variant="secondary" block onClick={() => toast(accountStep.googleUnavailable)}>
      <GoogleIcon className="size-5" />
      {accountStep.google}
    </Button>
  );
}
