"use client";

import { LoaderCircle } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/button";
import { onboardingChrome } from "@/constant/onboarding-content";
import {
  emptyDraft,
  isStepValid,
  phaseProgress,
  steps,
  type OnboardingDraft,
  type StepId,
} from "@/lib/onboarding";
import { duration, ease } from "@/lib/motion";
import { ACCOUNT_FORM_ID, AccountStep } from "./steps/AccountStep";
import { CategoryStep } from "./steps/CategoryStep";
import { ChainResultStep } from "./steps/ChainResultStep";
import { DetailsStep } from "./steps/DetailsStep";
import { LocationStep } from "./steps/LocationStep";
import { MatchingStep } from "./steps/MatchingStep";
import { PhaseIntroStep } from "./steps/PhaseIntroStep";
import { RoadmapStep } from "./steps/RoadmapStep";
import { SuccessStep } from "./steps/SuccessStep";
import { WantStep } from "./steps/WantStep";

const slide = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 40 }),
  center: { opacity: 1, x: 0 },
  exit: (dir: number) => ({ opacity: 0, x: dir * -40 }),
};

/** Airbnb-style sign-up onboarding (MASTER.md §5 "Sign-up onboarding"). */
export function OnboardingFlow() {
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [draft, setDraft] = useState<OnboardingDraft>(emptyDraft);
  const [submitting, setSubmitting] = useState(false);
  const [name, setName] = useState("");
  const photoRef = useRef<OnboardingDraft["photo"]>(null);

  const id: StepId = steps[index].id;
  const valid = isStepValid(id, draft);

  /** Merge a patch; revoke a replaced uploaded photo's object URL. */
  const update = useCallback((patch: Partial<OnboardingDraft>) => {
    if ("photo" in patch) {
      const old = photoRef.current;
      if (old?.uploaded && old.src !== patch.photo?.src) URL.revokeObjectURL(old.src);
      photoRef.current = patch.photo ?? null;
    }
    setDraft((d) => ({ ...d, ...patch }));
  }, []);

  useEffect(
    () => () => {
      if (photoRef.current?.uploaded) URL.revokeObjectURL(photoRef.current.src);
    },
    [],
  );

  const go = useCallback((delta: 1 | -1) => {
    setDir(delta);
    setIndex((i) => Math.min(steps.length - 1, Math.max(0, i + delta)));
  }, []);

  // Only advance if we're still on the matching step (the user may have gone back).
  const finishMatching = useCallback(() => {
    setDir(1);
    setIndex((i) => (steps[i].id === "matching" ? i + 1 : i));
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [index]);

  const renderStep = () => {
    switch (id) {
      case "roadmap":
        return <RoadmapStep />;
      case "intro-1":
        return <PhaseIntroStep phase={1} />;
      case "category":
        return <CategoryStep draft={draft} update={update} />;
      case "details":
        return <DetailsStep draft={draft} update={update} />;
      case "intro-2":
        return <PhaseIntroStep phase={2} />;
      case "want":
        return <WantStep draft={draft} update={update} />;
      case "location":
        return <LocationStep draft={draft} update={update} />;
      case "intro-3":
        return <PhaseIntroStep phase={3} />;
      case "matching":
        return <MatchingStep draft={draft} onDone={finishMatching} />;
      case "chain":
        return <ChainResultStep draft={draft} />;
      case "account":
        return (
          <AccountStep
            draft={draft}
            onSubmittingChange={setSubmitting}
            onSuccess={(n) => {
              setName(n);
              go(1);
            }}
          />
        );
      case "success":
        return <SuccessStep name={name} />;
    }
  };

  const progress = phaseProgress(index);
  const showBar = id !== "success";
  const primaryLabel =
    id === "roadmap" ? onboardingChrome.getStarted : id === "account" ? onboardingChrome.createAccount : onboardingChrome.next;

  return (
    <>
      <main className={showBar ? "flex-1 pt-8 pb-40 md:pt-14" : "flex-1 pt-8 pb-16 md:pt-14"}>
        <Container className="max-w-[1200px]">
          <AnimatePresence mode="wait" custom={dir} initial={false}>
            <motion.div
              key={id}
              custom={dir}
              variants={slide}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: duration.slow, ease: ease.smooth }}
            >
              {renderStep()}
            </motion.div>
          </AnimatePresence>
        </Container>
      </main>

      {showBar && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background">
          {/* 3-segment progress */}
          <div
            className="grid grid-cols-3 gap-1.5"
            role="progressbar"
            aria-label="Sign-up progress"
            aria-valuemin={0}
            aria-valuemax={steps.length - 1}
            aria-valuenow={index}
          >
            {progress.map((p, i) => (
              <span key={i} className="h-1.5 overflow-hidden bg-border">
                <motion.span
                  className="block h-full bg-text"
                  initial={false}
                  animate={{ width: `${p * 100}%` }}
                  transition={{ duration: duration.slow, ease: ease.smooth }}
                />
              </span>
            ))}
          </div>

          <Container className="flex h-20 max-w-[1200px] items-center justify-between">
            {index > 0 ? (
              <button
                type="button"
                onClick={() => go(-1)}
                disabled={submitting}
                className="-ml-2 cursor-pointer rounded-full px-2 py-2 text-body-strong text-text underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-50"
              >
                {onboardingChrome.back}
              </button>
            ) : (
              <span />
            )}

            {id === "account" ? (
              <Button type="submit" form={ACCOUNT_FORM_ID} disabled={submitting} className="min-w-40">
                {submitting && <LoaderCircle className="animate-spin" strokeWidth={2} />}
                {submitting ? onboardingChrome.creating : primaryLabel}
              </Button>
            ) : (
              <Button
                type="button"
                onClick={() => go(1)}
                disabled={!valid || id === "matching"}
                className="min-w-32"
              >
                {primaryLabel}
              </Button>
            )}
          </Container>
        </div>
      )}
    </>
  );
}
