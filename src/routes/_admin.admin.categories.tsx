import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Layers, Plus, Pencil, Trash2, Search, Eye, EyeOff, Sparkles, X } from "lucide-react";

import { supabase } from "@/lib/supabase";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { ImageUploader } from "@/components/common/ImageUploader";
import { cn } from "@/lib/utils";
import { translateCategoryName } from "@/lib/api/translate.functions";

export const Route = createFileRoute("/_admin/admin/categories")({
  component: AdminCategoriesPage,
});

type CategoryRow = {
  id: string;
  slug: string;
  name: string;
  name_ar: string | null;
  name_ckb: string | null;
  description: string | null;
  icon: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
};

type FormState = {
  id?: string;
  slug: string;
  name: string;
  name_ar: string;
  name_ckb: string;
  description: string;
  icon: string;
  image_url: string;
  sort_order: number;
  is_active: boolean;
};

const emptyForm: FormState = {
  slug: "", name: "", name_ar: "", name_ckb: "", description: "",
  icon: "", image_url: "", sort_order: 0, is_active: true,
};

function slugify(input: string) {
  return input.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function AdminCategoriesPage() {
  const { t } = useTranslation("admin");
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<FormState | null>(null);
  const [armedDelete, setArmedDelete] = useState<string | null>(null);

  const q = useQuery({
    queryKey: ["admin", "categories"],
    queryFn: async (): Promise<CategoryRow[]> => {
      const { data, error } = await (supabase.from("categories") as any)
        .select("*")
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return (data ?? []) as CategoryRow[];
    },
  });

  const save = useMutation({
    mutationFn: async (form: FormState) => {
      const payload = {
        slug: form.slug || slugify(form.name),
        name: form.name,
        name_ar: form.name_ar || null,
        name_ckb: form.name_ckb || null,
        description: form.description || null,
        icon: form.icon || null,
        image_url: form.image_url || null,
        sort_order: form.sort_order,
        is_active: form.is_active,
      };
      const tbl = supabase.from("categories") as any;
      if (form.id) {
        const { error } = await tbl.update(payload).eq("id", form.id);
        if (error) throw error;
      } else {
        const { error } = await tbl.insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      toast.success(t("categories.saved"));
      qc.invalidateQueries({ queryKey: ["admin", "categories"] });
      qc.invalidateQueries({ queryKey: ["categories"] });
      setEditing(null);
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : t("categories.save_failed")),
  });

  const toggleActive = useMutation({
    mutationFn: async (row: CategoryRow) => {
      const { error } = await supabase.from("categories").update({ is_active: !row.is_active }).eq("id", row.id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "categories"] });
      qc.invalidateQueries({ queryKey: ["categories"] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : t("categories.update_failed")),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("categories").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success(t("categories.deleted"));
      qc.invalidateQueries({ queryKey: ["admin", "categories"] });
      qc.invalidateQueries({ queryKey: ["categories"] });
      setArmedDelete(null);
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : t("categories.delete_failed")),
  });

  const handleDelete = (id: string) => {
    if (armedDelete === id) {
      remove.mutate(id);
    } else {
      setArmedDelete(id);
      setTimeout(() => setArmedDelete((p) => (p === id ? null : p)), 3000);
    }
  };

  const categories = q.data ?? [];
  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return categories;
    return categories.filter((c) =>
      [c.name, c.slug, c.name_ar ?? "", c.name_ckb ?? ""].join(" ").toLowerCase().includes(term),
    );
  }, [categories, search]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">

      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-brand p-6 text-primary-foreground shadow-lg shadow-primary/20 sm:p-8">
        <div className="pointer-events-none absolute -end-12 -top-14 h-44 w-44 rounded-full bg-white/15 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-12 start-1/3 h-36 w-36 rounded-full bg-fuchsia-300/25 blur-2xl" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-overlay [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:20px_20px]" />
        <div className="relative flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest opacity-75">{t("categories.kicker")}</p>
            <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{t("categories.heading")}</h1>
            <p className="mt-1.5 text-sm opacity-80">
              {categories.length} {categories.length === 1 ? "category" : "categories"} · manage sort order, translations, and visibility.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setEditing({ ...emptyForm, sort_order: (categories.at(-1)?.sort_order ?? 0) + 10 })}
            className="inline-flex h-10 items-center gap-2 rounded-2xl bg-white/20 px-4 text-sm font-semibold transition hover:bg-white/30"
          >
            <Plus className="h-4 w-4" /> {t("categories.new")}
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("categories.search")}
          className="h-11 w-full rounded-full border border-border/60 bg-card pl-10 pr-4 text-sm shadow-sm outline-none placeholder:text-muted-foreground focus:border-primary transition"
        />
      </div>

      {/* List */}
      {q.isLoading ? (
        <div className="flex justify-center py-16"><LoadingSpinner /></div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border/60 bg-muted/20 py-16 text-center">
          <Layers className="mx-auto h-8 w-8 text-muted-foreground/40" />
          <p className="mt-3 text-sm text-muted-foreground">
            {categories.length === 0 ? t("categories.empty") : t("categories.no_results")}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-border/60 bg-card shadow-sm">
          {filtered.map((c, i) => {
            const isArmed = armedDelete === c.id;
            return (
              <div
                key={c.id}
                className={cn(
                  "flex items-start gap-3 px-4 py-4 transition hover:bg-muted/30 sm:gap-4",
                  i !== 0 && "border-t border-border/50",
                  !c.is_active && "opacity-60",
                )}
              >
                {c.image_url ? (
                  <img src={c.image_url} alt="" className="h-11 w-11 shrink-0 rounded-2xl object-cover" />
                ) : (
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/12 text-primary">
                    <Layers className="h-5 w-5" />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-semibold">{c.name}</p>
                    <span className="rounded-full border border-border/60 bg-muted/40 px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                      {c.slug}
                    </span>
                    <span className="text-[10px] text-muted-foreground">{t("categories.order")} {c.sort_order}</span>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-[11px] text-muted-foreground">
                    {c.name_ar  && <span>AR: {c.name_ar}</span>}
                    {c.name_ckb && <span>CKB: {c.name_ckb}</span>}
                    {c.icon     && <span>icon: {c.icon}</span>}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleActive.mutate(c)}
                    title={c.is_active ? t("categories.hide") : t("categories.show")}
                    className="flex h-9 w-9 items-center justify-center rounded-2xl border border-border/60 bg-card text-muted-foreground transition hover:border-primary/40 hover:text-primary"
                  >
                    {c.is_active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing({
                      id: c.id, slug: c.slug, name: c.name,
                      name_ar: c.name_ar ?? "", name_ckb: c.name_ckb ?? "",
                      description: c.description ?? "", icon: c.icon ?? "",
                      image_url: c.image_url ?? "", sort_order: c.sort_order, is_active: c.is_active,
                    })}
                    className="flex h-9 w-9 items-center justify-center rounded-2xl border border-border/60 bg-card text-muted-foreground transition hover:border-primary/40 hover:text-primary"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(c.id)}
                    disabled={remove.isPending}
                    className={cn(
                      "inline-flex h-9 items-center gap-1 rounded-2xl border px-2.5 text-xs font-medium transition disabled:opacity-50",
                      isArmed
                        ? "border-rose-300 bg-rose-500/12 text-rose-600 hover:bg-rose-500/20"
                        : "border-border/60 bg-card text-muted-foreground hover:border-rose-300 hover:text-rose-600",
                    )}
                  >
                    {isArmed ? "Sure?" : <Trash2 className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Side panel */}
      {editing && (
        <CategoryPanel
          form={editing}
          onCancel={() => setEditing(null)}
          onChange={setEditing}
          onSave={() => save.mutate(editing)}
          saving={save.isPending}
        />
      )}
    </div>
  );
}

/* ─── Side panel ─────────────────────────────────────────────── */

function CategoryPanel({
  form,
  onChange,
  onCancel,
  onSave,
  saving,
}: {
  form: FormState;
  onChange: (f: FormState) => void;
  onCancel: () => void;
  onSave: () => void;
  saving: boolean;
}) {
  const { t } = useTranslation("admin");
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => onChange({ ...form, [k]: v });

  const [translating, setTranslating] = useState(false);

  const handleAiTranslate = async () => {
    const text = form.name.trim();
    if (!text) { toast.error(t("categories.ai_need_name")); return; }
    setTranslating(true);
    try {
      const result = await translateCategoryName({ text });
      onChange({ ...form, name_ar: result.ar || form.name_ar, name_ckb: result.ckb || form.name_ckb });
      toast.success(t("categories.ai_done"));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t("categories.ai_failed"));
    } finally {
      setTranslating(false);
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
        onClick={onCancel}
      />
      {/* Panel */}
      <aside className="fixed inset-y-0 end-0 z-50 flex w-full max-w-lg flex-col bg-background shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border/50 px-5 py-4">
          <h2 className="text-base font-semibold">
            {form.id ? t("categories.edit") : t("categories.new")}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-border/60 text-muted-foreground transition hover:bg-muted"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          <div className="space-y-4">

            <Field label={t("categories.name_en")} required>
              <input value={form.name} onChange={(e) => set("name", e.target.value)} className={inputCls} />
            </Field>

            <button
              type="button"
              onClick={handleAiTranslate}
              disabled={translating || !form.name.trim()}
              className="inline-flex h-9 items-center gap-2 rounded-full border border-primary/30 bg-primary/8 px-3 text-xs font-medium text-primary transition hover:bg-primary/15 disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {translating ? t("categories.ai_translating") : t("categories.ai_translate")}
            </button>

            <div className="grid grid-cols-2 gap-3">
              <Field label={t("categories.name_ar")}>
                <input value={form.name_ar} onChange={(e) => set("name_ar", e.target.value)} dir="rtl" className={inputCls} />
              </Field>
              <Field label={t("categories.name_ckb")}>
                <input value={form.name_ckb} onChange={(e) => set("name_ckb", e.target.value)} dir="rtl" className={inputCls} />
              </Field>
            </div>

            <Field label={t("categories.slug")} hint={t("categories.slug_hint")}>
              <input
                value={form.slug}
                onChange={(e) => set("slug", slugify(e.target.value))}
                placeholder={form.name ? slugify(form.name) : "category-slug"}
                className={cn(inputCls, "font-mono text-xs")}
              />
            </Field>

            <Field label={t("categories.description")}>
              <textarea
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                rows={2}
                className={cn(inputCls, "h-auto py-2.5")}
              />
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label={t("categories.icon")} hint={t("categories.icon_hint")}>
                <input value={form.icon} onChange={(e) => set("icon", e.target.value)} className={inputCls} />
              </Field>
              <Field label={t("categories.sort_order")}>
                <input
                  type="number"
                  value={form.sort_order}
                  onChange={(e) => set("sort_order", Number(e.target.value) || 0)}
                  className={inputCls}
                />
              </Field>
            </div>

            <Field label={t("categories.image_url")}>
              <ImageUploader
                value={form.image_url}
                onChange={(url) => set("image_url", url)}
                bucket="covers"
                folder="categories"
                aspect="wide"
              />
            </Field>

            <label className="flex items-center gap-2.5 text-sm">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) => set("is_active", e.target.checked)}
                className="h-4 w-4 rounded border-border accent-primary"
              />
              {t("categories.is_active")}
            </label>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 border-t border-border/50 p-5">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex h-10 items-center rounded-2xl border border-border/60 bg-card px-5 text-sm font-medium text-foreground transition hover:bg-muted"
          >
            {t("categories.cancel")}
          </button>
          <button
            type="button"
            disabled={saving || !form.name.trim()}
            onClick={onSave}
            className="inline-flex h-10 items-center rounded-2xl bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
          >
            {saving ? t("categories.saving") : t("categories.save")}
          </button>
        </div>
      </aside>
    </>
  );
}

const inputCls =
  "h-10 w-full rounded-xl border border-border/60 bg-background px-3 text-sm outline-none focus:border-primary transition";

function Field({
  label,
  hint,
  required,
  children,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-muted-foreground">
        {label} {required && <span className="text-primary">*</span>}
      </span>
      {children}
      {hint && <span className="mt-1 block text-[10px] text-muted-foreground">{hint}</span>}
    </label>
  );
}
