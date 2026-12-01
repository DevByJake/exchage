"use client";

import Image from "next/image";
import { zodResolver } from "@hookform/resolvers/zod";
import { Camera, ExternalLink, LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Link } from "@/i18n/navigation";
import { PageHeader } from "@/components/app/PageHeader";
import { ErrorState } from "@/components/app/StateViews";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { FieldError, FieldLabel, Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { ListSkeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { appLinks } from "@/constant/app-navigation";
import { useObjectUrl } from "@/hooks/use-object-url";
import { useApiErrorMessage } from "@/hooks/use-api-error-message";
import { getApiFieldErrors } from "@/lib/api-error";
import { toDateInputValue } from "@/lib/format";
import { IMAGE_TYPES, MAX_IMAGE_BYTES, profileSchema, type ProfileFormValues } from "@/lib/validations/profile";
import { useGetMyProfileQuery, useUpdateProfileMutation } from "@/store/features/user/user-api";
import type { Profile } from "@/store/features/user/user-types";
import { RatingsSection } from "./RatingsSection";

/** Returns a message key (FieldError translates it). */
function checkImage(file: File): string | null {
  if (!IMAGE_TYPES.includes(file.type)) return "profile.form.imageType";
  if (file.size > MAX_IMAGE_BYTES) return "profile.form.imageTooBig";
  return null;
}

export function ProfileView() {
  const t = useTranslations("profile.page");
  const { data: profile, error, isLoading, refetch } = useGetMyProfileQuery();

  return (
    <>
      <PageHeader
        eyebrow={t("eyebrow")}
        title={t("title")}
        description={t("body")}
        actions={
          profile && (
            <Button asChild variant="secondary">
              <Link href={appLinks.user(profile._id)}>
                <ExternalLink strokeWidth={1.75} />
                {t("viewPublic")}
              </Link>
            </Button>
          )
        }
      />
      <div className="mt-8">
        {isLoading ? <ListSkeleton rows={3} /> : error ? <ErrorState error={error} onRetry={refetch} /> : profile ? <ProfileForm key={profile.updatedAt} profile={profile} /> : null}
      </div>
      <section className="mt-12" aria-labelledby="my-ratings">
        <h2 id="my-ratings" className="mb-4 text-title2 text-text">
          {t("ratingsTitle")}
        </h2>
        <RatingsSection />
      </section>
    </>
  );
}

function ProfileForm({ profile }: { profile: Profile }) {
  const id = useId();
  const t = useTranslations("profile.form");
  const errorMessage = useApiErrorMessage();
  const [photo, setPhoto] = useState<File | null>(null);
  const [cover, setCover] = useState<File | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const photoPreview = useObjectUrl(photo);
  const coverPreview = useObjectUrl(cover);
  const [updateProfile, { isLoading, error }] = useUpdateProfileMutation();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    mode: "onTouched",
    defaultValues: {
      name: profile.name ?? "",
      phone: profile.phone ?? "",
      gender: profile.gender ?? "",
      dateOfBirth: toDateInputValue(profile.dateOfBirth),
      address: profile.address ?? "",
      bio: profile.bio ?? "",
    },
  });

  const pick = (setter: (f: File | null) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const problem = checkImage(file);
    setImageError(problem);
    if (!problem) setter(file);
  };

  const onSubmit = handleSubmit(async (v) => {
    try {
      await updateProfile({
        name: v.name,
        phone: v.phone || undefined,
        gender: v.gender || undefined,
        dateOfBirth: v.dateOfBirth || undefined,
        address: v.address || undefined,
        bio: v.bio || undefined,
        profileImage: photo,
        coverImage: cover,
      }).unwrap();
      setPhoto(null);
      setCover(null);
      toast(t("saved"));
    } catch (err) {
      const fields = getApiFieldErrors(err);
      (Object.keys(fields) as (keyof ProfileFormValues)[]).forEach((f) => setError(f, { message: fields[f] }));
    }
  });

  const field = (name: keyof ProfileFormValues) => ({
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] ? `${id}-${name}-error` : undefined,
  });

  const coverSrc = coverPreview ?? profile.cover_image;
  const photoSrc = photoPreview ?? profile.profile_image;

  return (
    <form noValidate onSubmit={onSubmit} className="relative bolts overflow-hidden rounded-card border border-border bg-surface">
      {/* cover + photo */}
      <div className="relative aspect-[4/1] min-h-28 bg-surface-muted">
        {coverSrc && <Image src={coverSrc} alt="" fill sizes="(min-width: 1024px) 960px, 100vw" unoptimized className="object-cover" />}
        <label className="absolute right-3 bottom-3 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-surface px-3 text-subhead-strong text-text focus-within:ring-2 focus-within:ring-brand">
          <Camera className="size-4" strokeWidth={1.75} />
          {t("cover")}
          <input type="file" accept={IMAGE_TYPES.join(",")} className="sr-only" onChange={pick(setCover)} />
        </label>
      </div>
      <div className="px-5 sm:px-7">
        <div className="-mt-10 flex items-end gap-3">
          <UserAvatar name={profile.name} src={photoSrc} size="xl" className="size-20 rounded-lg border-4 border-surface" />
          <label className="mb-1 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-surface px-3 text-subhead-strong text-text focus-within:ring-2 focus-within:ring-brand">
            <Camera className="size-4" strokeWidth={1.75} />
            {t("photo")}
            <input type="file" accept={IMAGE_TYPES.join(",")} className="sr-only" onChange={pick(setPhoto)} />
          </label>
        </div>
        <FieldError>{imageError}</FieldError>
      </div>

      <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-7">
        <div>
          <FieldLabel htmlFor={`${id}-name`}>{t("name")}</FieldLabel>
          <Input id={`${id}-name`} autoComplete="name" {...register("name")} {...field("name")} />
          <FieldError id={`${id}-name-error`}>{errors.name?.message}</FieldError>
        </div>
        <div>
          <FieldLabel htmlFor={`${id}-email`}>{t("email")}</FieldLabel>
          <Input id={`${id}-email`} value={profile.email} readOnly disabled aria-describedby={`${id}-email-hint`} />
          <p id={`${id}-email-hint`} className="mt-1.5 text-caption text-text-tertiary">
            {t("emailHint")}
          </p>
        </div>
        <div>
          <FieldLabel htmlFor={`${id}-phone`}>{t("phone")}</FieldLabel>
          <Input id={`${id}-phone`} type="tel" autoComplete="tel" placeholder={t("phonePlaceholder")} {...register("phone")} {...field("phone")} />
          <FieldError id={`${id}-phone-error`}>{errors.phone?.message}</FieldError>
        </div>
        <div>
          <FieldLabel htmlFor={`${id}-gender`}>{t("gender")}</FieldLabel>
          <NativeSelect id={`${id}-gender`} {...register("gender")}>
            <option value="">{t("genderNone")}</option>
            <option value="MALE">{t("genders.MALE")}</option>
            <option value="FEMALE">{t("genders.FEMALE")}</option>
          </NativeSelect>
        </div>
        <div>
          <FieldLabel htmlFor={`${id}-dob`}>{t("dateOfBirth")}</FieldLabel>
          <Input id={`${id}-dob`} type="date" max={new Date().toISOString().slice(0, 10)} {...register("dateOfBirth")} />
        </div>
        <div>
          <FieldLabel htmlFor={`${id}-address`}>{t("address")}</FieldLabel>
          <Input id={`${id}-address`} placeholder={t("addressPlaceholder")} {...register("address")} {...field("address")} />
          <FieldError id={`${id}-address-error`}>{errors.address?.message}</FieldError>
        </div>
        <div className="sm:col-span-2">
          <FieldLabel htmlFor={`${id}-bio`}>{t("bio")}</FieldLabel>
          <Textarea id={`${id}-bio`} placeholder={t("bioPlaceholder")} maxLength={500} {...register("bio")} {...field("bio")} />
          <FieldError id={`${id}-bio-error`}>{errors.bio?.message}</FieldError>
        </div>
        <div className="space-y-4 sm:col-span-2">
          <FormAlert>{error && !Object.keys(getApiFieldErrors(error)).length ? errorMessage(error) : null}</FormAlert>
          <Button type="submit" disabled={isLoading || (!isDirty && !photo && !cover)}>
            {isLoading && <LoaderCircle className="animate-spin" strokeWidth={2} />}
            {isLoading ? t("saving") : t("save")}
          </Button>
        </div>
      </div>
    </form>
  );
}
