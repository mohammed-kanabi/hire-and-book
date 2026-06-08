import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Plus, Save, Trash2 } from "lucide-react";

import { ImageUploader } from "@/components/common/ImageUploader";
import { useAuth } from "@/hooks/useAuth";
import {
  listAllHeroImages,
  upsertHeroImage,
  deleteHeroImage,
  type HeroGalleryImage,
} from "@/lib/api/hero-gallery.functions";
import {
  listAllRealMoments,
  upsertRealMoment,
  deleteRealMoment,
  type RealMoment,
} from "@/lib/api/real-moments.functions";

export const Route = createFileRoute("/_admin/admin/content")({
  component: AdminContentPage,
});

type HeroDraft = Omit<HeroGalleryImage, "id"> & { id?: string };
type MomentDraft = Omit<RealMoment, "id"> & { id?: string };

const emptyHero: HeroDraft = { image_url: "", alt: "", position: 0, is_active: true };
const emptyMoment: MomentDraft = { image_url: "", caption: "", position: 0, is_active: true };

type Tab = "hero" | "moments";

function AdminContentPage() {
  const [tab, setTab] = useState<Tab>("hero");
  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 pb-32 sm:pb-10">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Site content</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage homepage visuals shown to visitors.
        </p>
      </header>

      <div className="flex w-full overflow-x-auto sm:inline-flex sm:w-auto rounded-full border bg-card p-1">
        <button
          type="button"
          onClick={() => setTab("hero")}
          className={`flex-1 sm:flex-none whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition ${
            tab === "hero" ? "bg-primary text-primary-foreground" : "text-foreground/70 hover:text-foreground"
          }`}
        >
          Hero gallery
        </button>
        <button
          type="button"
          onClick={() => setTab("moments")}
          className={`flex-1 sm:flex-none whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition ${
            tab === "moments" ? "bg-primary text-primary-foreground" : "text-foreground/70 hover:text-foreground"
          }`}
        >
          Real moments
        </button>
      </div>

      {tab === "hero" ? <HeroGallerySection /> : <RealMomentsSection />}
    </div>
  );
}

/* ============================== HERO GALLERY ============================== */

function HeroGallerySection() {
  const list = useServerFn(listAllHeroImages);
  const upsert = useServerFn(upsertHeroImage);
  const remove = useServerFn(deleteHeroImage);
  const qc = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ["hero-gallery", "all"],
    queryFn: () => list(),
  });

  const [draft, setDraft] = useState<HeroDraft>(emptyHero);
  const invalidate = () => qc.invalidateQueries({ queryKey: ["hero-gallery"] });

  const saveMutation = useMutation({
    mutationFn: (row: HeroDraft) => upsert({ data: row }),
    onSuccess: () => {
      invalidate();
      setDraft(emptyHero);
    },
  });
  const deleteMutation = useMutation({
    mutationFn: (id: string) => remove({ data: { id } }),
    onSuccess: invalidate,
  });

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-lg font-semibold tracking-tight">Hero gallery</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Images shown in the homepage hero dome. Lower position appears first.
        </p>
      </section>

      <section className="rounded-2xl border bg-card p-4">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
          <Plus className="h-4 w-4" /> Add image
        </h3>
        <HeroForm
          value={draft}
          onChange={setDraft}
          onSubmit={() => saveMutation.mutate(draft)}
          saving={saveMutation.isPending}
          submitLabel="Add"
        />
        {saveMutation.error && (
          <p className="mt-2 text-xs text-destructive">{(saveMutation.error as Error).message}</p>
        )}
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-semibold">All images</h3>
        {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
        {error && <p className="text-sm text-destructive">{(error as Error).message}</p>}
        <ul className="space-y-3">
          {(data ?? []).map((row) => (
            <li key={row.id} className="rounded-2xl border bg-card p-3">
              <HeroEditableRow
                row={row}
                onSave={(next) => upsert({ data: { ...next, id: row.id } }).then(invalidate)}
                onDelete={() => deleteMutation.mutate(row.id)}
              />
            </li>
          ))}
          {data && data.length === 0 && (
            <li className="text-sm text-muted-foreground">No images yet.</li>
          )}
        </ul>
      </section>
    </div>
  );
}

function HeroForm({
  value,
  onChange,
  onSubmit,
  saving,
  submitLabel,
}: {
  value: HeroDraft;
  onChange: (v: HeroDraft) => void;
  onSubmit: () => void;
  saving: boolean;
  submitLabel: string;
}) {
  const { user } = useAuth();
  const folder = user?.id ?? "shared";
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="space-y-3"
    >
      <ImageUploader
        label="Hero image"
        value={value.image_url}
        onChange={(url) => onChange({ ...value, image_url: url })}
        bucket="covers"
        folder={folder}
        aspect="wide"
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          type="text"
          placeholder="Alt text"
          value={value.alt}
          onChange={(e) => onChange({ ...value, alt: e.target.value })}
          className="rounded-md border bg-background px-3 py-2 text-sm sm:col-span-2"
        />
        <input
          type="number"
          min={0}
          placeholder="Position"
          value={value.position}
          onChange={(e) => onChange({ ...value, position: Number(e.target.value) || 0 })}
          className="rounded-md border bg-background px-3 py-2 text-sm"
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-1.5 text-xs">
            <input
              type="checkbox"
              checked={value.is_active}
              onChange={(e) => onChange({ ...value, is_active: e.target.checked })}
            />
            Active
          </label>
          <button
            type="submit"
            disabled={saving || !value.image_url}
            className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" /> {saving ? "Saving…" : submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
}

function HeroEditableRow({
  row,
  onSave,
  onDelete,
}: {
  row: HeroGalleryImage;
  onSave: (next: Omit<HeroGalleryImage, "id">) => Promise<unknown>;
  onDelete: () => void;
}) {
  const [draft, setDraft] = useState<HeroDraft>({ ...row });
  const [saving, setSaving] = useState(false);
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <img
        src={row.image_url}
        alt={row.alt}
        className="h-16 w-24 flex-shrink-0 rounded-md object-cover"
      />
      <div className="flex-1">
        <HeroForm
          value={draft}
          onChange={setDraft}
          onSubmit={async () => {
            setSaving(true);
            try {
              await onSave({
                image_url: draft.image_url,
                alt: draft.alt,
                position: draft.position,
                is_active: draft.is_active,
              });
            } finally {
              setSaving(false);
            }
          }}
          saving={saving}
          submitLabel="Save"
        />
      </div>
      <button
        type="button"
        onClick={onDelete}
        className="inline-flex items-center gap-1.5 rounded-md border border-destructive/30 px-3 py-2 text-xs font-semibold text-destructive hover:bg-destructive/10"
      >
        <Trash2 className="h-3.5 w-3.5" /> Delete
      </button>
    </div>
  );
}

/* ============================== REAL MOMENTS ============================== */

function RealMomentsSection() {
  const list = useServerFn(listAllRealMoments);
  const upsert = useServerFn(upsertRealMoment);
  const remove = useServerFn(deleteRealMoment);
  const qc = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ["real-moments", "all"],
    queryFn: () => list(),
  });

  const [draft, setDraft] = useState<MomentDraft>(emptyMoment);
  const invalidate = () => qc.invalidateQueries({ queryKey: ["real-moments"] });

  const saveMutation = useMutation({
    mutationFn: (row: MomentDraft) => upsert({ data: row }),
    onSuccess: () => {
      invalidate();
      setDraft(emptyMoment);
    },
  });
  const deleteMutation = useMutation({
    mutationFn: (id: string) => remove({ data: { id } }),
    onSuccess: invalidate,
  });

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-lg font-semibold tracking-tight">Real moments</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Photo cards shown in the homepage "Real moments" swipeable stack. Lower position appears on top first.
        </p>
      </section>

      <section className="rounded-2xl border bg-card p-4">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
          <Plus className="h-4 w-4" /> Add moment
        </h3>
        <MomentForm
          value={draft}
          onChange={setDraft}
          onSubmit={() => saveMutation.mutate(draft)}
          saving={saveMutation.isPending}
          submitLabel="Add"
        />
        {saveMutation.error && (
          <p className="mt-2 text-xs text-destructive">{(saveMutation.error as Error).message}</p>
        )}
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-semibold">All moments</h3>
        {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
        {error && <p className="text-sm text-destructive">{(error as Error).message}</p>}
        <ul className="space-y-3">
          {(data ?? []).map((row) => (
            <li key={row.id} className="rounded-2xl border bg-card p-3">
              <MomentEditableRow
                row={row}
                onSave={(next) => upsert({ data: { ...next, id: row.id } }).then(invalidate)}
                onDelete={() => deleteMutation.mutate(row.id)}
              />
            </li>
          ))}
          {data && data.length === 0 && (
            <li className="text-sm text-muted-foreground">No moments yet.</li>
          )}
        </ul>
      </section>
    </div>
  );
}

function MomentForm({
  value,
  onChange,
  onSubmit,
  saving,
  submitLabel,
}: {
  value: MomentDraft;
  onChange: (v: MomentDraft) => void;
  onSubmit: () => void;
  saving: boolean;
  submitLabel: string;
}) {
  const { user } = useAuth();
  const folder = user?.id ?? "shared";
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="space-y-3"
    >
      <ImageUploader
        label="Moment photo"
        value={value.image_url}
        onChange={(url) => onChange({ ...value, image_url: url })}
        bucket="covers"
        folder={folder}
        aspect="square"
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          type="text"
          placeholder="Caption (optional)"
          value={value.caption}
          onChange={(e) => onChange({ ...value, caption: e.target.value })}
          className="rounded-md border bg-background px-3 py-2 text-sm sm:col-span-2"
        />
        <input
          type="number"
          min={0}
          placeholder="Position"
          value={value.position}
          onChange={(e) => onChange({ ...value, position: Number(e.target.value) || 0 })}
          className="rounded-md border bg-background px-3 py-2 text-sm"
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-1.5 text-xs">
            <input
              type="checkbox"
              checked={value.is_active}
              onChange={(e) => onChange({ ...value, is_active: e.target.checked })}
            />
            Active
          </label>
          <button
            type="submit"
            disabled={saving || !value.image_url}
            className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" /> {saving ? "Saving…" : submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
}

function MomentEditableRow({
  row,
  onSave,
  onDelete,
}: {
  row: RealMoment;
  onSave: (next: Omit<RealMoment, "id">) => Promise<unknown>;
  onDelete: () => void;
}) {
  const [draft, setDraft] = useState<MomentDraft>({ ...row });
  const [saving, setSaving] = useState(false);
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <img
        src={row.image_url}
        alt={row.caption}
        className="h-16 w-16 flex-shrink-0 rounded-md object-cover"
      />
      <div className="flex-1">
        <MomentForm
          value={draft}
          onChange={setDraft}
          onSubmit={async () => {
            setSaving(true);
            try {
              await onSave({
                image_url: draft.image_url,
                caption: draft.caption,
                position: draft.position,
                is_active: draft.is_active,
              });
            } finally {
              setSaving(false);
            }
          }}
          saving={saving}
          submitLabel="Save"
        />
      </div>
      <button
        type="button"
        onClick={onDelete}
        className="inline-flex items-center gap-1.5 rounded-md border border-destructive/30 px-3 py-2 text-xs font-semibold text-destructive hover:bg-destructive/10"
      >
        <Trash2 className="h-3.5 w-3.5" /> Delete
      </button>
    </div>
  );
}
