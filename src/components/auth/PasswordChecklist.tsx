import { Check } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import { passwordRules } from "@/lib/validations/auth";

/** Live password requirements (shared by sign-up and password reset). */
export function PasswordChecklist({ password }: { password: string }) {
  const t = useTranslations("auth.password");

  return (
    <ul className="mt-3 grid gap-1.5 sm:grid-cols-3" aria-label={t("requirements")}>
      {passwordRules.map((rule) => {
        const ok = rule.test(password);
        return (
          <li key={rule.id} className={cn("flex items-center gap-1.5 text-caption", ok ? "text-success-text" : "text-text-tertiary")}>
            <Check className="size-3.5 shrink-0" strokeWidth={ok ? 2.5 : 1.75} />
            {t(`rules.${rule.id}`)}
          </li>
        );
      })}
    </ul>
  );
}
