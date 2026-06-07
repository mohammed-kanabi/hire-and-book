import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Plus, Save, Trash2 } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { ImageUploader } from "@/components/common/ImageUploader";
import { useAuth } from "@/hooks/useAuth";
import {
  listAllHeroImages,
  upsertHeroImage,
  deleteHeroImage,
  type HeroGalleryImage,
} from "@/lib/api/hero-gallery.functions";

export const Route = createFileRoute("/_admin/admin/content")({
  component: AdminContentPage,
});

type DraftRow = Omit<HeroGalleryImage, "id"> & { id?: string };

const emptyDraft: DraftRow = { image_url: "", alt: "", position: 0, is_active: true };

function AdminContentPage() {
  const list = useServerFn(listAllHeroImages);
  const upsert = useServerFn(upsertHeroImage);
  const remove = useServerFn(deleteHeroImage);
  const qc = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ["hero-gallery", "all"],
    queryFn: () => list(),
  });

  const [draft, setDraft] = useState<DraftRow>(emptyDraft);

  const invalidateAll = () => {
    qc.invalidateQueries({ queryKey: ["hero-gallery"] });
  };

  const saveMutation = useMutation({
    mutationFn: (row: DraftRow) => upsert({ data: row }),
    onSuccess: () => {
      invalidateAll();
      setDraft(emptyDraft);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => remove({ data: { id } }),
    onSuccess: invalidateAll,
  });

  return (
    <AppShell withSidebar>
      <div className="space-y-8">
        <header>
          <h1 className="text-2xl font-bold tracking-tight">Hero gallery</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Images shown in the homepage hero dome. Lower position values appear first.
          </p>
        </header>

        {/* Add new */}
        <section className="rounded-2xl border bg-card p-4">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">
            <Plus className="h-4 w-4" /> Add image
          </h2>
          <ImageForm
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

        {/* Existing list */}
        <section className="space-y-3">
          <h2 className="text-sm font-semibold">All images</h2>
          {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
          {error && <p className="text-sm text-destructive">{(error as Error).message}</p>}
          <ul className="space-y-3">
            {(data ?? []).map((row) => (
              <li key={row.id} className="rounded-2xl border bg-card p-3">
                <EditableRow
                  row={row}
                  onSave={(next) => upsert({ data: { ...next, id: row.id } }).then(invalidateAll)}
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
    </AppShell>
  );
}

function ImageForm({
  value,
  onChange,
  onSubmit,
  saving,
  submitLabel,
}: {
  value: DraftRow;
  onChange: (v: DraftRow) => void;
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
      <div className="grid gap-3 sm:grid-cols-[1fr_120px_auto]">
        <input
          type="text"
          placeholder="Alt text"
          value={value.alt}
          onChange={(e) => onChange({ ...value, alt: e.target.value })}
          className="rounded-md border px-3 py-2 text-sm"
        />
        <input
          type="number"
          min={0}
          placeholder="Position"
          value={value.position}
          onChange={(e) => onChange({ ...value, position: Number(e.target.value) || 0 })}
          className="rounded-md border px-3 py-2 text-sm"
        />
        <div className="flex items-center gap-3">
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
            className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" /> {saving ? "Saving…" : submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
}

function EditableRow({
  row,
  onSave,
  onDelete,
}: {
  row: HeroGalleryImage;
  onSave: (next: Omit<HeroGalleryImage, "id">) => Promise<unknown>;
  onDelete: () => void;
}) {
  const [draft, setDraft] = useState<DraftRow>({ ...row });
  const [saving, setSaving] = useState(false);
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <img
        src={row.image_url}
        alt={row.alt}
        className="h-16 w-24 flex-shrink-0 rounded-md object-cover"
      />
      <div className="flex-1">
        <ImageForm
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
