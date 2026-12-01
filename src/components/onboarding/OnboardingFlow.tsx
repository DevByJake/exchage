"use client";

import dynamic from "next/dynamic";
import { LoaderCircle } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";

import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/button";
import { duration, ease } from "@/lib/motion";
import {
  ONBOARDING_FORM_IDS,
  emptyDraft,
  isStepValid,
  phaseProgress,
  steps,
  toBondRequestInput,
  type OnboardingDraft,
  type StepId,
} from "@/lib/onboarding";
import {
  clearOnboardingProgress,
  loadOnboardingProgress,
  saveOnboardingProgress,
  type OnboardingProgress,
} from "@/lib/onboarding-storage";
import { useCreateBondRequestMutation } from "@/store/features/bond-request/bond-request-api";
import type { RegisteredAccount } from "./steps/AccountStep";
import { CategoryStep } from "./steps/CategoryStep";
import { DetailsStep } from "./steps/DetailsStep";
import { LocationStep } from "./steps/LocationStep";
import { PhaseIntroStep } from "./steps/PhaseIntroStep";
import { RoadmapStep } from "./steps/RoadmapStep";
import type { ListingState } from "./steps/SuccessStep";
import { WantStep } from "./steps/WantStep";

// Phase-3 steps carry the heaviest code (ChainRing, forms, API mutations): split them out
// and preload them once the user reaches the Step 3 intro, so there's no visible delay.
const loadMatching = () => import("./steps/MatchingStep").then((m) => m.MatchingStep);
const loadChainResult = () => import("./steps/ChainResultStep").then((m) => m.ChainResultStep);
const loadAccount = () => import("./steps/AccountStep").then((m) => m.AccountStep);
const loadVerify = () => import("./steps/VerifyStep").then((m) => m.VerifyStep);
const loadSuccess = () => import("./steps/SuccessStep").then((m) => m.SuccessStep);

const MatchingStep = dynamic(loadMatching);
const ChainResultStep = dynamic(loadChainResult);
const AccountStep = dynamic(loadAccount);
const VerifyStep = dynamic(loadVerify);
const SuccessStep = dynamic(loadSuccess);

const preloadPhaseThree = () => Promise.all([loadMatching(), loadChainResult(), loadAccount(), loadVerify(), loadSuccess()]);

const stepIndex = (stepId: StepId) => steps.findIndex((s) => s.id === stepId);
const SAVE_DEBOUNCE_MS = 250;
const noopSubscribe = () => () => {};

type ResumeNotice = "restored" | "photoAgain" | null;
type Resume = { progress: OnboardingProgress; notice: ResumeNotice };

/** Where to resume saved progress (pure). Finished or invalid progress starts over. */
function resolveResume(saved: OnboardingProgress | null): Resume | null {
  if (!saved) return null;
  let index = Math.min(saved.index, steps.length - 1);
  if (index >= stepIndex("success")) return null;

  let notice: ResumeNotice = index > 0 ? "restored" : null;
  if (!saved.draft.photo && index > stepIndex("details")) {
    index = stepIndex("details"); // the uploaded photo couldn't be kept
    notice = "photoAgain";
  }
  if (steps[index].id === "verify" && !saved.account) index = stepIndex("account");
  return { progress: { ...saved, index }, notice };
}

const slide = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 40 }),
  center: { opacity: 1, x: 0 },
  exit: (dir: number) => ({ opacity: 0, x: dir * -40 }),
};

/**
 * Airbnb-style sign-up onboarding (MASTER.md §5 "Sign-up onboarding").
 *
 * The server and the hydration pass render a fresh flow; right after hydration
 * it remounts once (new `key`) and restores saved progress from sessionStorage
 * in its state initialisers, so there's no hydration mismatch and no effect-driven setState.
 */
export function OnboardingFlow() {
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  return <OnboardingFlowInner key={hydrated ? "client" : "server"} persist={hydrated} />;
}

function OnboardingFlowInner({ persist }: { persist: boolean }) {
  const [resume] = useState<Resume | null>(() => (persist ? resolveResume(loadOnboardingProgress()) : null));
  const [index, setIndex] = useState(resume?.progress.index ?? 0);
  const [dir, setDir] = useState(1);
  const [draft, setDraft] = useState<OnboardingDraft>(resume?.progress.draft ?? emptyDraft);
  const [submitting, setSubmitting] = useState(false);
  const [account, setAccount] = useState<RegisteredAccount | null>(resume?.progress.account ?? null);
  const [listing, setListing] = useState<ListingState | null>(null);
  const photoRef = useRef<OnboardingDraft["photo"]>(resume?.progress.draft.photo ?? null);
  const [createBondRequest] = useCreateBondRequestMutation();
  const t = useTranslations("onboarding");
  const ct = useTranslations("common");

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

  // Tell the user once that their progress came back.
  useEffect(() => {
    if (resume?.notice) toast(t(`chrome.${resume.notice}`));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per restore, in the language active then
  }, [resume]);

  // Debounced save of every change (client instance only) until the account is verified.
  useEffect(() => {
    if (!persist || steps[index].id === "success") return;
    const t = window.setTimeout(() => saveOnboardingProgress({ index, draft, account }), SAVE_DEBOUNCE_MS);
    return () => window.clearTimeout(t);
  }, [persist, index, draft, account]);

  /** Creates the real listing (POST /bond-request/create) once the user is signed in. */
  const publishListing = useCallback(
    async (source: OnboardingDraft = draft) => {
      setListing({ status: "publishing" });
      try {
        const bondRequest = await createBondRequest(toBondRequestInput(source, t, ct)).unwrap();
        setListing({ status: "live", bondRequest });
      } catch (error) {
        setListing({ status: "failed", error });
      }
    },
    [createBondRequest, draft, t, ct],
  );

  const retryListing = useCallback(() => void publishListing(), [publishListing]);

  /** "Edit listing" on the welcome screen: save the edits into the draft and publish again. */
  const editAndPublish = useCallback(
    (patch: Partial<OnboardingDraft>) => {
      const next = { ...draft, ...patch };
      setDraft(next);
      void publishListing(next);
    },
    [draft, publishListing],
  );

  const handleRegistered = useCallback(
    (registered: RegisteredAccount) => {
      setAccount(registered);
      go(1);
    },
    [go],
  );

  const handleVerified = useCallback(() => {
    clearOnboardingProgress(); // signed in now; /signup redirects home from here on
    go(1);
    void publishListing();
  }, [go, publishListing]);

  const backToAccount = useCallback(() => go(-1), [go]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    if (id === "intro-3") void preloadPhaseThree();
  }, [index, id]);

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
            defaultAccount={account}
            onSubmittingChange={setSubmitting}
            onRegistered={handleRegistered}
          />
        );
      case "verify":
        return account ? (
          <VerifyStep
            email={account.email}
            onVerified={handleVerified}
            onSubmittingChange={setSubmitting}
            onChangeEmail={backToAccount}
          />
        ) : null;
      case "success":
        return (
          <SuccessStep
            name={account?.name ?? ""}
            listing={listing}
            draft={draft}
            onRetry={retryListing}
            onEditAndPublish={editAndPublish}
          />
        );
    }
  };

  const progress = phaseProgress(index);
  const showBar = id !== "success";
  const formId = id === "account" ? ONBOARDING_FORM_IDS.account : id === "verify" ? ONBOARDING_FORM_IDS.verify : null;
  const primaryLabel =
    id === "roadmap"
      ? t("chrome.getStarted")
      : id === "account"
        ? t("chrome.createAccount")
        : id === "verify"
          ? t("chrome.verify")
          : t("chrome.next");
  const busyLabel = id === "verify" ? t("chrome.verifying") : t("chrome.creating");

  return (
    <>
      <main className={showBar ? "flex-1 pt-8 pb-40 md:pt-14" : "flex-1 pt-8 pb-16 md:pt-14"}>
        <Container className="max-w-300">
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
            aria-label={t("chrome.progress")}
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

          <Container className="flex min-h-20 max-w-300 items-center justify-between gap-3 py-3">
            {index > 0 ? (
              <button
                type="button"
                onClick={() => go(-1)}
                disabled={submitting}
                className="-ml-2 shrink-0 cursor-pointer rounded-full px-2 py-2 text-body-strong text-text underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-50"
              >
                {t("chrome.back")}
              </button>
            ) : (
              <span />
            )}

            {formId ? (
              <Button type="submit" form={formId} disabled={submitting} className="h-auto min-h-12 min-w-40 py-2 whitespace-normal">
                {submitting && <LoaderCircle className="animate-spin" strokeWidth={2} />}
                {submitting ? busyLabel : primaryLabel}
              </Button>
            ) : (
              <Button type="button" onClick={() => go(1)} disabled={!valid || id === "matching"} className="h-auto min-h-12 min-w-32 py-2 whitespace-normal">
                {primaryLabel}
              </Button>
            )}
          </Container>
        </div>
      )}
    </>
  );
}
