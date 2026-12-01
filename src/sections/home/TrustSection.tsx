import { BadgeCheck } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { Section } from "@/components/layout/Section";
import { CodeBlock, type CodeLine } from "@/components/shared/blueprint/CodeBlock";
import { TechChip } from "@/components/shared/blueprint/TechChip";
import { Reveal } from "@/components/shared/Reveal";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { users } from "@/constant/mock-items";
import { intlLocale } from "@/i18n/routing";
import { personName } from "@/lib/mock-copy";

const ROWS = ["verified", "score", "lock", "help"] as const;

/** Sample profile numbers and its illustrative log (code is not translated). */
const card = {
  user: users.puspita,
  score: 92,
  exchanges: 14,
  onTime: 1,
  log: [
    [["id", "verify"], ["p", "."], ["m", "phone"], ["p", "()"], ["s", "  ✓"]],
    [["id", "verify"], ["p", "."], ["m", "id"], ["p", "()"], ["s", "  ✓"]],
    [["id", "chain"], ["p", "."], ["m", "lock"], ["p", "("], ["s", "all_confirmed"], ["p", ")"]],
  ] as CodeLine[],
};

const corners = ["top-2 left-2", "top-2 right-2", "bottom-2 left-2", "bottom-2 right-2"];

/** Dark section with spec modules + a double-ring score card (MASTER.md §2 "Blueprint system"). */
export function TrustSection() {
  const t = useTranslations("home.trust");
  const tm = useTranslations("marketplace");
  const tc = useTranslations("common.hubs");
  const locale = useLocale();
  const num = new Intl.NumberFormat(intlLocale[locale]);
  const pct = new Intl.NumberFormat(intlLocale[locale], { style: "percent" });
  const name = personName(tm, card.user);
  const stats = [
    { key: "exchanges", label: t("card.exchanges"), value: num.format(card.exchanges) },
    { key: "onTime", label: t("card.onTime"), value: pct.format(card.onTime) },
  ];

  return (
    <Section id="trust" tone="dark" aria-labelledby="trust-title">
      <div className="grid gap-14 lg:grid-cols-[1.25fr_1fr] lg:gap-20">
        <div>
          <SectionHeading id="trust-title" eyebrow={t("eyebrow")} title={t("title")} body={t("body")} />

          {/* spec modules */}
          <ul className="mt-12 grid gap-3 sm:grid-cols-2">
            {ROWS.map((row, i) => (
              <Reveal as="li" key={row} delay={i * 0.06} className="bolts relative rounded-card border border-border bg-surface p-5 pt-6">
                {corners.map((pos) => (
                  <span key={pos} aria-hidden="true" className={`absolute size-[3px] rounded-full bg-text-tertiary ${pos}`} />
                ))}
                <span className="font-mono text-micro text-text-tertiary uppercase">SAFE-{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-4 text-body-strong text-text">{t(`rows.${row}.title`)}</h3>
                <p className="mt-1.5 text-subhead text-text-secondary">{t(`rows.${row}.body`)}</p>
              </Reveal>
            ))}
          </ul>
        </div>

        {/* double-ring score card */}
        <Reveal className="flex items-center lg:justify-end">
          <div className="w-full max-w-sm rounded-[28px] border border-border bg-background p-2">
            <div className="rounded-[20px] border border-border bg-surface p-6 sm:p-7">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <UserAvatar name={name} size="lg" />
                  <div>
                    <p className="text-title3 text-text">{name}</p>
                    <p className="text-subhead text-text-secondary">{tc("sylhet.label")}</p>
                  </div>
                </div>
                <TechChip>{t("card.sample")}</TechChip>
              </div>

              <div className="mt-8">
                <div className="flex items-end justify-between">
                  <span className="font-mono text-micro text-text-tertiary uppercase">{t("card.scoreLabel")}</span>
                  <span className="text-[56px] leading-none font-bold tracking-[-0.05em] text-text">{num.format(card.score)}</span>
                </div>
                {/* segmented meter */}
                <div
                  className="mt-4 grid grid-cols-10 gap-1"
                  role="meter"
                  aria-label={t("card.scoreLabel")}
                  aria-valuenow={card.score}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  {Array.from({ length: 10 }, (_, k) => (
                    <span key={k} className={k < Math.round(card.score / 10) ? "h-1.5 rounded-full bg-success" : "h-1.5 rounded-full bg-border"} />
                  ))}
                </div>
              </div>

              <dl className="mt-6 grid grid-cols-2 gap-3">
                {stats.map((s) => (
                  <div key={s.key} className="rounded-md border border-border p-4">
                    <dt className="font-mono text-micro text-text-tertiary uppercase">{s.label}</dt>
                    <dd className="mt-1.5 text-title2 text-text">{s.value}</dd>
                  </div>
                ))}
              </dl>

              <CodeBlock lines={card.log} className="mt-4 bg-background" />

              <p className="mt-5 flex items-center gap-2 text-subhead text-success-text">
                <BadgeCheck className="size-4" strokeWidth={1.75} />
                {t("card.verified")}
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
