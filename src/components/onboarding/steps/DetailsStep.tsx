"use client";

import Image from "next/image";
import { Check, ImagePlus } from "lucide-react";
import { useId, useState } from "react";

import { FieldError, FieldLabel, Input } from "@/components/ui/input";
import { detailsStep } from "@/constant/onboarding-content";
import { samplePhotos, type Condition, type OnboardingDraft } from "@/lib/onboarding";
import { cn } from "@/lib/utils";
import { Segmented } from "../Segmented";
import { StepTitle } from "../StepTitle";

const MAX_BYTES = 10 * 1024 * 1024;

export function DetailsStep({
  draft,
  update,
}: {
  draft: OnboardingDraft;
  update: (patch: Partial<OnboardingDraft>) => void;
}) {
  const id = useId();
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const samples = samplePhotos(draft.category);

  const takeFile = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return setError(detailsStep.notImage);
    if (file.size > MAX_BYTES) return setError(detailsStep.tooBig);
    setError(null);
    update({ photo: { src: URL.createObjectURL(file), uploaded: true } });
  };

  const fileInput = (
    <input
      id={`${id}-file`}
      type="file"
      accept="image/*"
      className="sr-only"
      onChange={(e) => {
        takeFile(e.target.files?.[0]);
        e.target.value = "";
      }}
    />
  );

  return (
    <div className="mx-auto max-w-2xl">
      <StepTitle>{detailsStep.title}</StepTitle>
      <p className="mt-3 text-body text-text-secondary">{detailsStep.body}</p>

      {/* photo */}
      <div className="mt-10">
        {draft.photo ? (
          <div className="overflow-hidden rounded-card border border-border bg-surface">
            <div className="relative aspect-4/3 bg-surface-muted">
              <Image
                src={draft.photo.src}
                alt={draft.title || "Your item"}
                fill
                unoptimized={draft.photo.uploaded}
                sizes="(min-width: 768px) 672px, 100vw"
                className="object-cover"
              />
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-3">
              <label
                htmlFor={`${id}-file`}
                className="cursor-pointer rounded-full text-subhead-strong text-text underline underline-offset-4 focus-within:ring-2 focus-within:ring-brand"
              >
                {detailsStep.replace}
                {fileInput}
              </label>
              <button
                type="button"
                onClick={() => update({ photo: null })}
                className="cursor-pointer rounded-full text-subhead-strong text-text-secondary underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                {detailsStep.remove}
              </button>
            </div>
          </div>
        ) : (
          <label
            htmlFor={`${id}-file`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              takeFile(e.dataTransfer.files?.[0]);
            }}
            className={cn(
              "flex aspect-4/3 cursor-pointer flex-col items-center justify-center gap-3 rounded-card border border-dashed bg-surface px-6 text-center transition-colors duration-200 focus-within:ring-2 focus-within:ring-brand sm:aspect-[16/8]",
              dragging ? "border-text bg-surface-muted" : "border-border-strong",
            )}
          >
            <ImagePlus className="size-8 text-text" strokeWidth={1.5} />
            <span className="text-body-strong text-text">{detailsStep.upload}</span>
            <span className="text-caption text-text-tertiary">{detailsStep.uploadHint}</span>
            {fileInput}
          </label>
        )}
        <FieldError>{error}</FieldError>

        {!draft.photo?.uploaded && (
          <div className="mt-6">
            <p className="text-subhead-strong text-text">{detailsStep.orSample}</p>
            <div role="radiogroup" aria-label={detailsStep.orSample} className="mt-3 grid grid-cols-4 gap-2 sm:gap-3">
              {samples.map((s) => {
                const selected = draft.photo?.src === s.src;
                return (
                  <button
                    key={s.src}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    aria-label={s.alt}
                    onClick={() => update({ photo: { src: s.src, uploaded: false } })}
                    className={cn(
                      "relative aspect-square cursor-pointer overflow-hidden rounded-md border bg-surface-muted outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98]",
                      selected ? "border-text ring-2 ring-text" : "border-border",
                    )}
                  >
                    <Image src={s.src} alt="" fill sizes="160px" className="object-cover" />
                    {selected && (
                      <span className="absolute top-1.5 right-1.5 grid size-6 place-items-center rounded-full bg-primary text-on-primary">
                        <Check className="size-3.5" strokeWidth={2.5} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* title */}
      <div className="mt-10">
        <FieldLabel htmlFor={`${id}-title`}>{detailsStep.titleLabel}</FieldLabel>
        <Input
          id={`${id}-title`}
          value={draft.title}
          maxLength={60}
          placeholder={detailsStep.titlePlaceholder}
          onChange={(e) => update({ title: e.target.value })}
        />
        <p className="mt-1.5 text-right text-caption text-text-tertiary">{draft.title.length}/60</p>
      </div>

      {/* condition */}
      <div className="mt-6">
        <p className="mb-2 text-subhead-strong text-text">{detailsStep.conditionLabel}</p>
        <Segmented<Condition>
          label={detailsStep.conditionLabel}
          options={detailsStep.conditions}
          value={draft.condition}
          onChange={(condition) => update({ condition })}
        />
      </div>
    </div>
  );
}
