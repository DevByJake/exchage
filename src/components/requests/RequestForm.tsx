"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, LocateFixed, MapPin } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { Controller, useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { FieldError, FieldLabel, Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { useApiErrorMessage } from "@/hooks/use-api-error-message";
import { getApiFieldErrors } from "@/lib/api-error";
import { HUB_COORDINATES } from "@/lib/onboarding";
import { cn } from "@/lib/utils";
import { bondRequestFormSchema, type BondRequestFormValues } from "@/lib/validations/bond-request";
import type { CreateBondRequestInput, GeoPoint } from "@/store/features/bond-request/bond-request-types";

type Coords = GeoPoint["coordinates"];
type LocationChoice = { mode: "hub"; hub: string } | { mode: "gps"; coords: Coords };

const DEFAULT_RADIUS = 30;

/** Hub order in the picker; labels/areas are `common.hubs.<value>`. */
const HUBS = ["dhaka", "chattogram", "sylhet", "khulna", "rajshahi"] as const;
type Hub = (typeof HUBS)[number];
const isHub = (v: string): v is Hub => (HUBS as readonly string[]).includes(v);

/** Picks the hub whose coordinates match exactly, else treats it as a GPS point. */
function locationFrom(point?: GeoPoint): LocationChoice {
  if (!point) return { mode: "hub", hub: "dhaka" };
  const hub = Object.entries(HUB_COORDINATES).find(([, c]) => c[0] === point.coordinates[0] && c[1] === point.coordinates[1]);
  return hub ? { mode: "hub", hub: hub[0] } : { mode: "gps", coords: point.coordinates };
}

/**
 * Create/edit a bond request (MASTER.md §5c). Location is a hub or the
 * browser's position (GeoJSON order: [longitude, latitude]).
 */
export function RequestForm({
  initial,
  submitLabel,
  submittingLabel,
  onSubmit,
  error,
  isSubmitting,
}: {
  initial?: Partial<CreateBondRequestInput>;
  submitLabel: string;
  submittingLabel: string;
  onSubmit: (input: CreateBondRequestInput) => void;
  error?: unknown;
  isSubmitting: boolean;
}) {
  const t = useTranslations("requests.form");
  const tc = useTranslations("common.hubs");
  const errorMessage = useApiErrorMessage();
  const id = useId();
  const [location, setLocation] = useState<LocationChoice>(() => locationFrom(initial?.location));
  const [geo, setGeo] = useState<"idle" | "locating" | "denied">("idle");

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<BondRequestFormValues>({
    resolver: zodResolver(bondRequestFormSchema),
    mode: "onTouched",
    defaultValues: {
      offer: initial?.offer ?? "",
      want: initial?.want ?? "",
      description: initial?.description ?? "",
      radius: initial?.radius ?? DEFAULT_RADIUS,
    },
  });

  const serverFields = getApiFieldErrors(error);

  const useMyLocation = () => {
    if (!("geolocation" in navigator)) return setGeo("denied");
    setGeo("locating");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ mode: "gps", coords: [Number(pos.coords.longitude.toFixed(5)), Number(pos.coords.latitude.toFixed(5))] });
        setGeo("idle");
      },
      () => {
        setGeo("denied");
        setLocation((l) => (l.mode === "gps" ? { mode: "hub", hub: "dhaka" } : l));
      },
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 300_000 },
    );
  };

  const submit = handleSubmit((values) => {
    const coordinates = location.mode === "hub" ? HUB_COORDINATES[location.hub] : location.coords;
    onSubmit({
      offer: values.offer,
      want: values.want,
      description: values.description || undefined,
      radius: values.radius,
      location: { type: "Point", coordinates },
    });
  });

  const field = (name: keyof BondRequestFormValues) => ({
    "aria-invalid": !!(errors[name] || serverFields[name]),
    "aria-describedby": errors[name] || serverFields[name] ? `${id}-${name}-error` : undefined,
  });

  return (
    <form noValidate onSubmit={submit} className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <FieldLabel htmlFor={`${id}-offer`}>{t("offer")}</FieldLabel>
          <Input id={`${id}-offer`} placeholder={t("offerPlaceholder")} maxLength={500} {...register("offer")} {...field("offer")} />
          <FieldError id={`${id}-offer-error`}>{errors.offer?.message ?? serverFields.offer}</FieldError>
        </div>
        <div>
          <FieldLabel htmlFor={`${id}-want`}>{t("want")}</FieldLabel>
          <Input id={`${id}-want`} placeholder={t("wantPlaceholder")} maxLength={500} {...register("want")} {...field("want")} />
          <FieldError id={`${id}-want-error`}>{errors.want?.message ?? serverFields.want}</FieldError>
        </div>
      </div>

      <div>
        <FieldLabel htmlFor={`${id}-description`}>{t("description")}</FieldLabel>
        <Textarea id={`${id}-description`} maxLength={1000} {...register("description")} {...field("description")} />
        <p className="mt-1.5 text-caption text-text-tertiary">{t("descriptionHint")}</p>
        <FieldError id={`${id}-description-error`}>{errors.description?.message ?? serverFields.description}</FieldError>
      </div>

      <fieldset>
        <legend className="mb-2 text-subhead-strong text-text">{t("location")}</legend>
        <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <NativeSelect
            aria-label={t("hubMode")}
            value={location.mode === "hub" ? location.hub : ""}
            onChange={(e) => setLocation({ mode: "hub", hub: e.target.value })}
          >
            {location.mode === "gps" && <option value="">{t("gpsUsing")}</option>}
            {HUBS.map((h) => (
              <option key={h} value={h}>
                {tc(`${h}.label`)}
              </option>
            ))}
          </NativeSelect>
          <Button type="button" variant={location.mode === "gps" ? "primary" : "secondary"} onClick={useMyLocation} disabled={geo === "locating"}>
            {geo === "locating" ? <LoaderCircle className="animate-spin" strokeWidth={2} /> : <LocateFixed strokeWidth={1.75} />}
            {t("gpsMode")}
          </Button>
        </div>
        <p role="status" className={cn("mt-2 flex items-center gap-1.5 text-caption", geo === "denied" ? "text-danger" : "text-text-secondary")}>
          <MapPin className="size-3.5" strokeWidth={1.75} />
          {geo === "locating"
            ? t("gpsLocating")
            : geo === "denied"
              ? t("gpsDenied")
              : location.mode === "gps"
                ? t("gpsUsingAt", { lat: location.coords[1], lng: location.coords[0] })
                : isHub(location.hub)
                  ? tc(`${location.hub}.areas`)
                  : null}
        </p>
      </fieldset>

      <Controller
        control={control}
        name="radius"
        render={({ field: radius }) => (
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label htmlFor={`${id}-radius`} className="text-subhead-strong text-text">
                {t("radius")}
              </label>
              <span className="font-mono text-micro text-text uppercase">{t("radiusValue", { km: radius.value })}</span>
            </div>
            <input
              id={`${id}-radius`}
              type="range"
              min={5}
              max={500}
              step={5}
              value={radius.value}
              onChange={(e) => radius.onChange(Number(e.target.value))}
              onBlur={radius.onBlur}
              className="w-full cursor-pointer accent-primary"
            />
          </div>
        )}
      />

      <FormAlert>{error && !Object.keys(serverFields).length ? errorMessage(error) : null}</FormAlert>

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting && <LoaderCircle className="animate-spin" strokeWidth={2} />}
        {isSubmitting ? submittingLabel : submitLabel}
      </Button>
    </form>
  );
}
