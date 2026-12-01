"use client";

import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { GoogleIcon } from "@/components/shared/brand-icons";
import { Button } from "@/components/ui/button";

/** UI only for now (MASTER.md §3): explains that Google sign-in is coming. */
export function GoogleButton() {
  const t = useTranslations("auth.google");
  return (
    <Button type="button" variant="secondary" block onClick={() => toast(t("unavailable"))}>
      <GoogleIcon className="size-5" />
      {t("label")}
    </Button>
  );
}
