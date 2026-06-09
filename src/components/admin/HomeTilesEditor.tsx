import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Pencil, Save, X, Eye, EyeOff, Trash2 } from "lucide-react";

import { supabase } from "@/lib/supabase";
import { useUpload } from "@/hooks/useUpload";
import { ImageUploader } from "@/components/common/ImageUploader";

export type LocaleCode = "en" | "ar" | "ckb";
export type I18nMap = Partial<Record<LocaleCode, string>>;

export type HomeTile = {
  id: string;
  tile_key: string;
  label: string;
  sub: string;
  badge: string;
  image_url: string;
  variant: string;
  span_class: string;
  sort_order: number;
  is_active: boolean;
  label_i18n: I18nMap;
  sub_i18n: I18nMap;
  badge_i18n: I18nMap;
};

const LOCALES: { code: LocaleCode; name: string; dir: "ltr" | "rtl" }[] = [
  { code: "en", name: "English", dir: "ltr" },
  { code: "ar", name: "العربية", dir: "rtl" },
  { code: "ckb", name: "کوردی (Sorani)", dir: "rtl" },
];

const QUERY_KEY = ["admin", "home-tiles"] as const;

async function fetchTiles(): Promise<HomeTile[]> {
  const { data, error } = await (supabase.from("home_category_tiles") as any)
    .select("*")
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return (data ?? []) as HomeTile[];
}

export function HomeTilesEditor() {
  const qc = useQueryClient();
  const { data: tiles = [], isLoading } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: fetchTiles,
  });
  const [editing, setEditing] = useState<HomeTile | null>(null);

  const save = useMutation({
    mutationFn: async (tile: HomeTile) => {
      const { error } = await (supabase.from("home_category_tiles") as any)
        .update({
          label: tile.label_i18n.en || tile.label,
          sub: tile.sub_i18n.en || tile.sub,
          badge: tile.badge_i18n.en || tile.badge,
          image_url: tile.image_url,
          is_active: tile.is_active,
          label_i18n: tile.label_i18n,
          sub_i18n: tile.sub_i18n,
          badge_i18n: tile.badge_i18n,
        })
        .eq("id", tile.id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Tile saved");
      qc.invalidateQueries({ queryKey: QUERY_KEY });
      qc.invalidateQueries({ queryKey: ["home-tiles"] });
      setEditing(null);
    },
    onError: (e: any) => toast.error(e?.message ?? "Couldn't save tile"),
  });

  if (isLoading) {
    return <p className="text-xs text-muted-foreground">Loading tiles…</p>;
  }

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {tiles.map((tile) => (
          <div
            key={tile.id}
            className="flex gap-3 rounded-lg border border-border bg-background p-2"
          >
            <div
              className="h-16 w-20 shrink-0 rounded-md bg-cover bg-center"
              style={{
                backgroundImage: tile.image_url ? `url(${tile.image_url})` : undefined,
                backgroundColor: tile.image_url ? undefined : "var(--muted)",
              }}
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{tile.label}</p>
              <p className="truncate text-[11px] text-muted-foreground">
                {tile.sub || "—"}
              </p>
              <div className="mt-1 flex items-center gap-2 text-[10px] text-muted-foreground">
                <span className="rounded bg-muted px-1.5 py-0.5">{tile.tile_key}</span>
                {tile.badge && (
                  <span className="rounded bg-primary/10 px-1.5 py-0.5 text-primary">
                    {tile.badge}
                  </span>
                )}
                {tile.is_active ? (
                  <Eye className="h-3 w-3" />
                ) : (
                  <EyeOff className="h-3 w-3 text-destructive" />
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setEditing(tile)}
              className="self-start rounded-md border border-border p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
              aria-label="Edit tile"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      {editing && (
        <TileEditDialog
          tile={editing}
          onClose={() => setEditing(null)}
          onSave={(t) => save.mutate(t)}
          saving={save.isPending}
        />
      )}
    </div>
  );
}

function extractStoragePath(url: string, bucket: string): string | null {
  try {
    const u = new URL(url);
    const signedPrefix = `/storage/v1/object/sign/${bucket}/`;
    if (u.pathname.includes(signedPrefix)) {
      return u.pathname.split(signedPrefix)[1];
    }
    const publicPrefix = `/storage/v1/object/public/${bucket}/`;
    if (u.pathname.includes(publicPrefix)) {
      return u.pathname.split(publicPrefix)[1];
    }
    return null;
  } catch {
    return null;
  }
}

function TileEditDialog({
  tile,
  onClose,
  onSave,
  saving,
}: {
  tile: HomeTile;
  onClose: () => void;
  onSave: (tile: HomeTile) => void;
  saving: boolean;
}) {
  const initialForm: HomeTile = {
    ...tile,
    label_i18n: { en: tile.label, ...(tile.label_i18n ?? {}) },
    sub_i18n: { en: tile.sub, ...(tile.sub_i18n ?? {}) },
    badge_i18n: { en: tile.badge, ...(tile.badge_i18n ?? {}) },
  };
  const [form, setForm] = useState<HomeTile>(initialForm);
  const [currentImageUrl, setCurrentImageUrl] = useState(tile.image_url);
  const [activeLocale, setActiveLocale] = useState<LocaleCode>("en");
  const { remove } = useUpload();

  const set = <K extends keyof HomeTile>(k: K, v: HomeTile[K]) =>
    setForm((p) => ({ ...p, [k]: v }));

  const setI18n = (
    field: "label_i18n" | "sub_i18n" | "badge_i18n",
    locale: LocaleCode,
    value: string,
  ) =>
    setForm((p) => ({ ...p, [field]: { ...(p[field] ?? {}), [locale]: value } }));

  const handleImageChange = async (newUrl: string) => {
    if (currentImageUrl && currentImageUrl !== newUrl) {
      const oldPath = extractStoragePath(currentImageUrl, "covers");
      if (oldPath) {
        try {
          await remove("covers", oldPath);
          toast.success("Old image removed from storage");
        } catch (e) {
          console.warn("Failed to delete old image:", e);
        }
      }
    }
    setCurrentImageUrl(newUrl);
    set("image_url", newUrl);
  };

  const handleRemoveImage = async () => {
    if (!currentImageUrl) return;
    const oldPath = extractStoragePath(currentImageUrl, "covers");
    if (oldPath) {
      try {
        await remove("covers", oldPath);
        toast.success("Image deleted from storage");
      } catch (e) {
        toast.error("Failed to delete image from storage");
        console.warn("Storage delete failed:", e);
        return;
      }
    }
    setCurrentImageUrl("");
    set("image_url", "");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-card p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Edit tile
            </p>
            <p className="text-base font-semibold">{tile.tile_key}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-muted-foreground hover:bg-accent"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3">
          <label className="block">
            <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Image
            </span>
            <div className="mt-1">
              <ImageUploader
                value={form.image_url}
                onChange={handleImageChange}
                bucket="covers"
                folder="home-tiles"
                aspect="wide"
              />
            </div>
            {form.image_url && (
              <button
                type="button"
                onClick={handleRemoveImage}
                className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-destructive/30 px-2.5 py-1 text-[11px] font-medium text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="h-3 w-3" />
                Delete image from storage
              </button>
            )}
          </label>

          <div className="rounded-lg border border-border bg-muted/30 p-2">
            <div className="mb-2 flex gap-1">
              {LOCALES.map((loc) => (
                <button
                  key={loc.code}
                  type="button"
                  onClick={() => setActiveLocale(loc.code)}
                  className={`flex-1 rounded-md px-2 py-1.5 text-[11px] font-medium transition ${
                    activeLocale === loc.code
                      ? "bg-primary text-primary-foreground"
                      : "bg-background text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {loc.name}
                </button>
              ))}
            </div>

            {LOCALES.filter((l) => l.code === activeLocale).map((loc) => (
              <div key={loc.code} className="space-y-3" dir={loc.dir}>
                <label className="block">
                  <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Label ({loc.name})
                    {loc.code !== "en" && (
                      <span className="ms-1 text-muted-foreground/60">— falls back to English if empty</span>
                    )}
                  </span>
                  <input
                    value={form.label_i18n[loc.code] ?? ""}
                    onChange={(e) => setI18n("label_i18n", loc.code, e.target.value)}
                    className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                  />
                </label>

                <label className="block">
                  <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Subtitle ({loc.name})
                  </span>
                  <textarea
                    value={form.sub_i18n[loc.code] ?? ""}
                    onChange={(e) => setI18n("sub_i18n", loc.code, e.target.value)}
                    rows={2}
                    className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  />
                </label>

                <label className="block">
                  <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Badge ({loc.name})
                  </span>
                  <input
                    value={form.badge_i18n[loc.code] ?? ""}
                    onChange={(e) => setI18n("badge_i18n", loc.code, e.target.value)}
                    placeholder="Popular, Featured…"
                    className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                  />
                </label>
              </div>
            ))}
          </div>


          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => set("is_active", e.target.checked)}
            />
            Active (show on homepage)
          </label>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-md border border-border px-4 text-sm"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={saving || !(form.label_i18n.en ?? "").trim()}
            onClick={() => onSave(form)}
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}
