import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import { Logo } from "@/components/layout/Logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  const t = useTranslations("layout.notFound");
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-5 py-24 text-center">
      <Logo />
      <p className="mt-12 text-hero text-text-tertiary">404</p>
      <h1 className="mt-4 text-title1 text-text">{t("title")}</h1>
      <p className="mt-2 max-w-sm text-body text-text-secondary">{t("body")}</p>
      <Button asChild className="mt-8">
        <Link href="/">{t("cta")}</Link>
      </Button>
    </main>
  );
}
