import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  ImagePlus,
  Images,
  Pencil,
  Trash2,
  X,
} from "lucide-react";

import { ImageUploader } from "@/components/common/ImageUploader";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import {
  listAllHeroImages,
  upsertHeroImage,
  deleteHeroImage,
} from "@/lib/api/hero-gallery.functions";
import {
  listAllRealMoments,
  upsertRealMoment,
  deleteRealMoment,
} from "@/lib/api/real-moments.functions";

export const Route = createFileRoute("/_admin/admin/content")({
  head: () => ({ meta: [{ title: "Content — Admin" }] }),
  component: AdminContentPage,
});

/* ------------------------- Normalized section model ---------------------- */

interface Item {
  id: string;
  image_url: string;
  text: string;
  position: number;
  is_active: boolean;
}

interface SaveInput {
  id?: string;
  image_url: string;
  text?: string;
  position?: number;
  is_active?: boolean;
}

interface SectionConfig {
  queryKey: string;
  title: string;
  description: string;
  textLabel: string;
  textPlaceholder: string;
  /** Card image aspect. */
  aspect: "wide" | "square";
  gridClass: string;
  list: () => Promise<Item[]>;
  save: (input: SaveInput) => Promise<unknown>;
  remove: (id: string) => Promise<unknown>;
}

const HERO_SECTION: SectionConfig = {
  queryKey: "hero-gallery",
  title: "Dome gallery",
  description: "Photos shown in the rotating dome on the home page. Order here is the order visitors see.",
  textLabel: "Alt text",
  textPlaceholder: "Describe the photo (for accessibility)",
  aspect: "wide",
  gridClass: "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3",
  list: async () =>
    (await listAllHeroImages()).map((r) => ({
      id: r.id,
      image_url: r.image_url,
      text: r.alt,
      position: r.position,
      is_active: r.is_active,
    })),
  save: (i) =>
    upsertHeroImage({
      id: i.id,
      image_url: i.image_url,
      alt: i.text,
      position: i.position,
      is_active: i.is_active,
    }),
  remove: (id) => deleteHeroImage({ id }),
};

const MOMENTS_SECTION: SectionConfig = {
  queryKey: "real-moments",
  title: "Real moments",
  description: "Photo cards in the swipeable \"Real moments\" stack on the home page.",
  textLabel: "Caption",
  textPlaceholder: "Short caption (optional)",
  aspect: "square",
  gridClass: "grid-cols-2 sm:grid-cols-3 xl:grid-cols-4",
  list: async () =>
    (await listAllRealMoments()).map((r) => ({
      id: r.id,
      image_url: r.image_url,
      text: r.caption,
      position: r.position,
      is_active: r.is_active,
    })),
  save: (i) =>
    upsertRealMoment({
      id: i.id,
      image_url: i.image_url,
      caption: i.text,
      position: i.position,
      is_active: i.is_active,
    }),
  remove: (id) => deleteRealMoment({ id }),
};

/* --------------------------------- Page ---------------------------------- */

type Tab = "hero" | "moments";

function AdminContentPage() {
  const [tab, setTab] = useState<Tab>("hero");
  const config = tab === "hero" ? HERO_SECTION : MOMENTS_SECTION;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
            Site content
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">Homepage photos</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Upload, reorder, hide or remove the photos visitors see.
          </p>
        </div>
      </header>

      {/* Segmented tabs */}
      <div className="flex w-full max-w-sm rounded-full border border-border/70 bg-muted/50 p-1">
        {(
          [
            { id: "hero", label: "Dome gallery" },
            { id: "moments", label: "Real moments" },
          ] as const
        ).map(({ id, label }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={cn(
              "flex-1 rounded-full py-2 text-center text-sm font-semibold transition-all duration-300",
              tab === id
                ? "bg-gradient-brand text-primary-foreground shadow-md"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* keyed so per-card state resets when switching tabs */}
      <GallerySection key={tab} config={config} />
    </div>
  );
}

/* ------------------------------- Section --------------------------------- */

function GallerySection({ config }: { config: SectionConfig }) {
  const qc = useQueryClient();
  const { user } = useAuth();
  const folder = user?.id ?? "shared";

  const { data, isLoading, error } = useQuery({
    queryKey: [config.queryKey, "all"],
    queryFn: config.list,
  });
  const items = data ?? [];
  const invalidate = () => qc.invalidateQueries({ queryKey: [config.queryKey] });

  const saveMutation = useMutation({
    mutationFn: config.save,
    onSuccess: invalidate,
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: config.remove,
    onSuccess: () => {
      invalidate();
      toast.success("Photo removed");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  /** New upload → immediately becomes a live row at the end. */
  const addFromUrl = async (url: string) => {
    if (!url) return;
    const nextPos = items.length ? Math.max(...items.map((i) => i.position)) + 1 : 0;
    await saveMutation.mutateAsync({ image_url: url, position: nextPos, is_active: true });
    toast.success(`Photo added to ${config.title}`);
  };

  /** Swap with neighbor; rewrites positions as clean 0..n indexes. */
  const move = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    const order = [...items];
    [order[index], order[target]] = [order[target], order[index]];
    const changed = order
      .map((item, idx) => ({ item, idx }))
      .filter(({ item, idx }) => item.position !== idx);
    await Promise.all(
      changed.map(({ item, idx }) =>
        config.save({
          id: item.id,
          image_url: item.image_url,
          text: item.text,
          position: idx,
          is_active: item.is_active,
        }),
      ),
    );
    invalidate();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Images className="h-4 w-4 text-primary" />
        <h2 className="text-sm font-bold">{config.title}</h2>
        <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
          {items.length} photo{items.length === 1 ? "" : "s"}
        </span>
      </div>
      <p className="-mt-2 text-sm text-muted-foreground">{config.description}</p>

      {error && (
        <p className="rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {(error as Error).message}
        </p>
      )}

      {isLoading ? (
        <div className="flex h-40 items-center justify-center">
          <LoadingSpinner />
        </div>
      ) : (
        <div className={cn("grid gap-3 sm:gap-4", config.gridClass)}>
          {/* Upload tile */}
          <div className="flex flex-col overflow-hidden rounded-3xl border-2 border-dashed border-primary/30 bg-primary/5 transition hover:border-primary/60">
            <div className={cn("relative w-full", config.aspect === "wide" ? "aspect-video" : "aspect-square")}>
              <div className="absolute inset-0 [&>div]:h-full [&>div]:rounded-none [&_button]:rounded-none">
                <ImageUploader
                  value=""
                  onChange={addFromUrl}
                  bucket="covers"
                  folder={folder}
                  aspect={config.aspect}
                  compact
                />
              </div>
            </div>
            <p className="flex items-center justify-center gap-1.5 px-3 py-2.5 text-center text-xs font-semibold text-primary">
              <ImagePlus className="h-3.5 w-3.5" /> Add photo — goes live instantly
            </p>
          </div>

          {items.map((item, index) => (
            <PhotoCard
              key={item.id}
              item={item}
              index={index}
              total={items.length}
              config={config}
              folder={folder}
              onReplace={async (url) => {
                if (!url) return;
                await saveMutation.mutateAsync({ ...item, image_url: url });
                toast.success("Photo replaced");
              }}
              onToggle={async () => {
                await saveMutation.mutateAsync({ ...item, is_active: !item.is_active });
                toast.success(item.is_active ? "Photo hidden from site" : "Photo is now visible");
              }}
              onSaveText={async (text) => {
                await saveMutation.mutateAsync({ ...item, text });
                toast.success("Saved");
              }}
              onMove={(dir) => move(index, dir)}
              onDelete={() => deleteMutation.mutate(item.id)}
            />
          ))}
        </div>
      )}

      {!isLoading && items.length === 0 && (
        <p className="text-sm text-muted-foreground">
          No photos yet — use the upload tile above and they appear on the home page right away.
        </p>
      )}
    </div>
  );
}

/* ------------------------------- Photo card ------------------------------ */

function PhotoCard({
  item,
  index,
  total,
  config,
  folder,
  onReplace,
  onToggle,
  onSaveText,
  onMove,
  onDelete,
}: {
  item: Item;
  index: number;
  total: number;
  config: SectionConfig;
  folder: string;
  onReplace: (url: string) => Promise<void>;
  onToggle: () => Promise<void>;
  onSaveText: (text: string) => Promise<void>;
  onMove: (dir: -1 | 1) => void;
  onDelete: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(item.text);
  const [armed, setArmed] = useState(false);

  // Disarm the delete confirmation after a moment.
  useEffect(() => {
    if (!armed) return;
    const id = setTimeout(() => setArmed(false), 3000);
    return () => clearTimeout(id);
  }, [armed]);

  useEffect(() => setText(item.text), [item.text]);

  return (
    <div
      className={cn(
        "group flex flex-col overflow-hidden rounded-3xl border bg-card shadow-sm transition hover:shadow-md",
        item.is_active ? "border-border/60" : "border-border/60 opacity-90",
      )}
    >
      {/* Image — tap to replace */}
      <div className={cn("relative w-full", config.aspect === "wide" ? "aspect-video" : "aspect-square")}>
        <div
          className={cn(
            "absolute inset-0 [&>div]:h-full [&>div]:rounded-none [&_img]:transition",
            !item.is_active && "[&_img]:grayscale [&_img]:opacity-60",
          )}
        >
          <ImageUploader
            value={item.image_url}
            onChange={onReplace}
            bucket="covers"
            folder={folder}
            aspect={config.aspect}
            compact
          />
        </div>

        {/* Order chip */}
        <span className="pointer-events-none absolute start-2 top-2 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-sm">
          #{index + 1}
        </span>

        {/* Hidden chip */}
        {!item.is_active && (
          <span className="pointer-events-none absolute end-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-sm">
            <EyeOff className="h-3 w-3" /> Hidden
          </span>
        )}
      </div>

      {/* Caption / alt preview */}
      {editing ? (
        <div className="space-y-2 p-3">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={config.textPlaceholder}
            autoFocus
            className="h-9 w-full rounded-xl border border-input bg-background px-3 text-xs outline-none focus:border-primary"
          />
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={async () => {
                await onSaveText(text.trim());
                setEditing(false);
              }}
              className="inline-flex h-8 flex-1 items-center justify-center gap-1 rounded-xl bg-primary text-xs font-semibold text-primary-foreground"
            >
              <Check className="h-3.5 w-3.5" /> Save
            </button>
            <button
              type="button"
              onClick={() => {
                setEditing(false);
                setText(item.text);
              }}
              className="inline-flex h-8 items-center justify-center rounded-xl border border-border px-2.5 text-xs font-medium text-muted-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <p className="truncate px-3 pt-2.5 text-xs text-muted-foreground">
          {item.text || <span className="italic opacity-60">No {config.textLabel.toLowerCase()}</span>}
        </p>
      )}

      {/* Action bar */}
      <div className="flex items-center justify-between gap-1 p-2">
        <div className="flex items-center gap-0.5">
          <CardButton
            label="Move earlier"
            disabled={index === 0}
            onClick={() => onMove(-1)}
          >
            <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
          </CardButton>
          <CardButton
            label="Move later"
            disabled={index === total - 1}
            onClick={() => onMove(1)}
          >
            <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
          </CardButton>
        </div>
        <div className="flex items-center gap-0.5">
          <CardButton label={item.is_active ? "Hide from site" : "Show on site"} onClick={onToggle}>
            {item.is_active ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          </CardButton>
          <CardButton label={`Edit ${config.textLabel.toLowerCase()}`} onClick={() => setEditing(true)}>
            <Pencil className="h-3.5 w-3.5" />
          </CardButton>
          <button
            type="button"
            aria-label={armed ? "Confirm delete" : "Delete photo"}
            title={armed ? "Tap again to confirm" : "Delete photo"}
            onClick={() => {
              if (armed) {
                setArmed(false);
                onDelete();
              } else {
                setArmed(true);
              }
            }}
            className={cn(
              "inline-flex h-8 items-center justify-center gap-1 rounded-xl text-xs font-semibold transition",
              armed
                ? "bg-destructive px-2.5 text-destructive-foreground"
                : "w-8 text-destructive hover:bg-destructive/10",
            )}
          >
            <Trash2 className="h-3.5 w-3.5" />
            {armed && "Sure?"}
          </button>
        </div>
      </div>
    </div>
  );
}

function CardButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:opacity-30 disabled:pointer-events-none"
    >
      {children}
    </button>
  );
}
