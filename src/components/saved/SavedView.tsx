"use client";

import { ArrowRight, BookmarkCheck, LoaderCircle, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { toast } from "sonner";

import { useRouter } from "@/i18n/navigation";
import { PageHeader } from "@/components/app/PageHeader";
import { Pagination } from "@/components/app/Pagination";
import { EmptyState, ErrorState } from "@/components/app/StateViews";
import { StatusChip } from "@/components/app/StatusChip";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FormAlert } from "@/components/ui/form-alert";
import { FieldError, FieldLabel, Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { ListSkeleton } from "@/components/ui/skeleton";
import { useApiErrorMessage } from "@/hooks/use-api-error-message";
import {
  useCreateSavedBondMutation,
  useDeleteSavedBondMutation,
  useGetMySavedBondsQuery,
  useUpdateSavedBondMutation,
} from "@/store/features/saved-bond/saved-bond-api";
import type { SavedBond, SavedBondInput } from "@/store/features/saved-bond/saved-bond-types";

const empty: SavedBondInput = { offer: "", want: "", tag: "" };

/** Errors are message keys (FieldError translates them). */
const REQUIRED = "saved.form.required";
function validate(v: SavedBondInput) {
  const e: Partial<Record<keyof SavedBondInput, string>> = {};
  if (!v.offer.trim()) e.offer = REQUIRED;
  if (!v.want.trim()) e.want = REQUIRED;
  if (!v.tag.trim()) e.tag = REQUIRED;
  return e;
}

/** Offer / want / tag fields, shared by "add" and "edit". */
function PairFields({ value, onChange, errors }: { value: SavedBondInput; onChange: (v: SavedBondInput) => void; errors: Partial<Record<keyof SavedBondInput, string>> }) {
  const id = useId();
  const t = useTranslations("saved.form");
  const f = (k: keyof SavedBondInput, label: string, placeholder?: string) => (
    <div>
      <FieldLabel htmlFor={`${id}-${k}`}>{label}</FieldLabel>
      <Input
        id={`${id}-${k}`}
        value={value[k]}
        placeholder={placeholder}
        maxLength={k === "tag" ? 40 : 200}
        onChange={(e) => onChange({ ...value, [k]: e.target.value })}
        aria-invalid={!!errors[k]}
        aria-describedby={errors[k] ? `${id}-${k}-error` : undefined}
      />
      <FieldError id={`${id}-${k}-error`}>{errors[k]}</FieldError>
    </div>
  );
  return (
    <div className="grid gap-4 sm:grid-cols-[1fr_1fr_160px]">
      {f("offer", t("offer"))}
      {f("want", t("want"))}
      {f("tag", t("tag"), t("tagPlaceholder"))}
    </div>
  );
}

export function SavedView({ page, q }: { page: number; q?: string }) {
  const id = useId();
  const t = useTranslations("saved");
  const errorMessage = useApiErrorMessage();
  const router = useRouter();
  const [search, setSearch] = useState(q ?? "");
  const [draft, setDraft] = useState<SavedBondInput>(empty);
  const [errors, setErrors] = useState<Partial<Record<keyof SavedBondInput, string>>>({});
  const [editing, setEditing] = useState<SavedBond | null>(null);
  const [deleting, setDeleting] = useState<SavedBond | null>(null);

  const { data, error, isLoading, isFetching, refetch } = useGetMySavedBondsQuery({ page, limit: 10, searchTerm: q });
  const [create, createState] = useCreateSavedBondMutation();
  const [remove, removeState] = useDeleteSavedBondMutation();

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const v = validate(draft);
    setErrors(v);
    if (Object.keys(v).length) return;
    try {
      await create({ offer: draft.offer.trim(), want: draft.want.trim(), tag: draft.tag.trim() }).unwrap();
      setDraft(empty);
      toast(t("savedToast"));
    } catch {
      // shown below
    }
  };

  return (
    <>
      <PageHeader eyebrow={t("page.eyebrow")} title={t("page.title")} description={t("page.body")} />

      <form noValidate onSubmit={add} className="relative bolts mt-8 space-y-4 rounded-card border border-border bg-surface p-5">
        <PairFields value={draft} onChange={setDraft} errors={errors} />
        <FormAlert>{createState.error ? errorMessage(createState.error) : null}</FormAlert>
        <Button type="submit" disabled={createState.isLoading}>
          {createState.isLoading ? <LoaderCircle className="animate-spin" strokeWidth={2} /> : <Plus strokeWidth={1.75} />}
          {createState.isLoading ? t("form.adding") : t("form.add")}
        </Button>
      </form>

      <form
        role="search"
        className="relative mt-8 sm:w-80"
        onSubmit={(e) => {
          e.preventDefault();
          router.push(search.trim() ? `/saved?q=${encodeURIComponent(search.trim())}` : "/saved");
        }}
      >
        <label htmlFor={`${id}-q`} className="sr-only">
          {t("search")}
        </label>
        <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-text-tertiary" strokeWidth={1.75} />
        <Input id={`${id}-q`} type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("search")} className="h-11 pl-10" />
      </form>

      <div className="mt-4" aria-busy={isFetching}>
        {isLoading ? (
          <ListSkeleton rows={3} />
        ) : error ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : !data?.result.length ? (
          <EmptyState icon={BookmarkCheck} title={t("empty.title")} hint={t("empty.hint")} />
        ) : (
          <>
            <ul className="relative bolts bolts-sm divide-y divide-border overflow-hidden rounded-card border border-border bg-surface">
              {data.result.map((b) => (
                <li key={b._id} className="flex flex-wrap items-center gap-3 p-4">
                  <StatusChip>{b.tag}</StatusChip>
                  <span className="flex min-w-0 flex-1 items-center gap-2 text-subhead-strong text-text">
                    <span className="truncate">{b.offer}</span>
                    <ArrowRight className="size-4 shrink-0 text-text-tertiary" strokeWidth={1.75} aria-label={t("list.for")} />
                    <span className="truncate">{b.want}</span>
                  </span>
                  <span className="flex gap-1">
                    <Button variant="ghost" size="icon" aria-label={t("list.edit", { name: b.offer })} onClick={() => setEditing(b)}>
                      <Pencil strokeWidth={1.75} />
                    </Button>
                    <Button variant="ghost" size="icon" aria-label={t("list.delete", { name: b.offer })} onClick={() => setDeleting(b)}>
                      <Trash2 strokeWidth={1.75} />
                    </Button>
                  </span>
                </li>
              ))}
            </ul>
            <Pagination meta={data.meta} basePath="/saved" params={{ q }} />
          </>
        )}
      </div>

      {editing && <EditModal key={editing._id} bond={editing} onClose={() => setEditing(null)} />}

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={t("delete.title")}
        description={t("delete.body")}
        confirmLabel={t("delete.confirm")}
        destructive
        loading={removeState.isLoading}
        onConfirm={async () => {
          if (!deleting) return;
          try {
            await remove(deleting._id).unwrap();
            toast(t("delete.done"));
          } catch (err) {
            toast(errorMessage(err));
          }
          setDeleting(null);
        }}
      />
    </>
  );
}

function EditModal({ bond, onClose }: { bond: SavedBond; onClose: () => void }) {
  const [value, setValue] = useState<SavedBondInput>({ offer: bond.offer, want: bond.want, tag: bond.tag });
  const [errors, setErrors] = useState<Partial<Record<keyof SavedBondInput, string>>>({});
  const [update, { isLoading, error }] = useUpdateSavedBondMutation();
  const t = useTranslations("saved");
  const errorMessage = useApiErrorMessage();

  return (
    <Modal open onOpenChange={(o) => !o && onClose()} title={t("edit.title")} className="sm:max-w-2xl">
      <form
        noValidate
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          const v = validate(value);
          setErrors(v);
          if (Object.keys(v).length) return;
          try {
            await update({ id: bond._id, changes: { offer: value.offer.trim(), want: value.want.trim(), tag: value.tag.trim() } }).unwrap();
            toast(t("savedToast"));
            onClose();
          } catch {
            // shown below
          }
        }}
      >
        <PairFields value={value} onChange={setValue} errors={errors} />
        <FormAlert>{error ? errorMessage(error) : null}</FormAlert>
        <Button type="submit" disabled={isLoading}>
          {isLoading && <LoaderCircle className="animate-spin" strokeWidth={2} />}
          {t("edit.save")}
        </Button>
      </form>
    </Modal>
  );
}
