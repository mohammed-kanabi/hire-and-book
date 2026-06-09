import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Layers, Plus, Pencil, Trash2, Search, Eye, EyeOff, Sparkles } from "lucide-react";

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
  slug: "",
  name: "",
  name_ar: "",
  name_ckb: "",
  description: "",
  icon: "",
  image_url: "",
  sort_order: 0,
  is_active: true,
};

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function AdminCategoriesPage() {
  const { t } = useTranslation("admin");
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<FormState | null>(null);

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
      const { error } = await supabase
        .from("categories")
        .update({ is_active: !row.is_active })
        .eq("id", row.id);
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
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : t("categories.delete_failed")),
  });

  const categories = q.data ?? [];
  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return categories;
    return categories.filter((c) =>
      [c.name, c.slug, c.name_ar ?? "", c.name_ckb ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(term),
    );
  }, [categories, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8C857D]">
            {t("categories.kicker")}
          </p>
          <h1
            className="mt-1 text-3xl text-[#3A3335]"
            style={{ fontFamily: "'Newsreader', serif", fontStyle: "italic" }}
          >
            {t("categories.heading")}
          </h1>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              ...emptyForm,
              sort_order: (categories.at(-1)?.sort_order ?? 0) + 10,
            })
          }
          className="inline-flex h-10 items-center gap-2 rounded-full bg-[#D97757] px-4 text-sm font-medium text-white transition hover:bg-[#c4684a]"
        >
          <Plus className="h-4 w-4" strokeWidth={1.75} />
          {t("categories.new")}
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C857D]" strokeWidth={1.5} />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("categories.search")}
          className="h-10 w-full rounded-full border border-[#E8E2DA] bg-white pl-9 pr-3 text-sm text-[#3A3335] placeholder:text-[#8C857D] outline-none focus:border-[#D97757]"
        />
      </div>

      {q.isLoading ? (
        <div className="flex justify-center py-16">
          <LoadingSpinner />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#E8E2DA] bg-[#FAF7F2] py-16 text-center">
          <Layers className="mx-auto h-8 w-8 text-[#8C857D]" strokeWidth={1.5} />
          <p className="mt-3 text-sm text-[#8C857D]">
            {categories.length === 0 ? t("categories.empty") : t("categories.no_results")}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#E8E2DA] bg-[#FAF7F2]">
          {filtered.map((c, i) => (
            <div
              key={c.id}
              className={cn(
                "flex items-start gap-4 px-4 py-4 transition hover:bg-white sm:px-5",
                i !== 0 && "border-t border-[#E8E2DA]",
                !c.is_active && "opacity-60",
              )}
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white ring-2 ring-[#E8E2DA]">
                <Layers className="h-4 w-4 text-[#D97757]" strokeWidth={1.5} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate text-sm font-semibold text-[#3A3335]">{c.name}</p>
                  <span className="inline-flex items-center rounded-full border border-[#E8E2DA] bg-white px-2 py-0.5 font-mono text-[10px] text-[#8C857D]">
                    {c.slug}
                  </span>
                  <span className="text-[10px] text-[#8C857D]">{t("categories.order")} {c.sort_order}</span>
                </div>
                <div className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-[11px] text-[#8C857D]">
                  {c.name_ar && <span>AR: {c.name_ar}</span>}
                  {c.name_ckb && <span>CKB: {c.name_ckb}</span>}
                  {c.icon && <span>icon: {c.icon}</span>}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => toggleActive.mutate(c)}
                  title={c.is_active ? t("categories.hide") : t("categories.show")}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E8E2DA] bg-white px-3 text-xs font-medium text-[#3A3335] transition hover:border-[#D97757]/40 hover:text-[#D97757]"
                >
                  {c.is_active ? (
                    <Eye className="h-3.5 w-3.5" strokeWidth={1.5} />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5" strokeWidth={1.5} />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      id: c.id,
                      slug: c.slug,
                      name: c.name,
                      name_ar: c.name_ar ?? "",
                      name_ckb: c.name_ckb ?? "",
                      description: c.description ?? "",
                      icon: c.icon ?? "",
                      image_url: c.image_url ?? "",
                      sort_order: c.sort_order,
                      is_active: c.is_active,
                    })
                  }
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E8E2DA] bg-white px-3 text-xs font-medium text-[#3A3335] transition hover:border-[#D97757]/40 hover:text-[#D97757]"
                >
                  <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                  {t("categories.edit_btn")}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(t("categories.confirm_delete", { name: c.name }))) remove.mutate(c.id);
                  }}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E8E2DA] bg-white px-3 text-xs font-medium text-[#3A3335] transition hover:border-rose-300 hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <CategoryDialog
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

function CategoryDialog({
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
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) =>
    onChange({ ...form, [k]: v });

  const translate = useServerFn(translateCategoryName);
  const [translating, setTranslating] = useState(false);

  const handleAiTranslate = async () => {
    const text = form.name.trim();
    if (!text) {
      toast.error(t("categories.ai_need_name"));
      return;
    }
    setTranslating(true);
    try {
      const result = await translate({ data: { text } });
      onChange({
        ...form,
        name_ar: result.ar || form.name_ar,
        name_ckb: result.ckb || form.name_ckb,
      });
      toast.success(t("categories.ai_done"));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t("categories.ai_failed"));
    } finally {
      setTranslating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center">
      <div className="w-full max-w-lg rounded-2xl border border-[#E8E2DA] bg-[#FBF9F6] p-6 shadow-2xl">
        <h2
          className="text-2xl text-[#3A3335]"
          style={{ fontFamily: "'Newsreader', serif", fontStyle: "italic" }}
        >
          {form.id ? t("categories.edit") : t("categories.new")}
        </h2>

        <div className="mt-4 grid gap-3">
          <Field label={t("categories.name_en")} required>
            <input
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              className={input}
            />
          </Field>

          <button
            type="button"
            onClick={handleAiTranslate}
            disabled={translating || !form.name.trim()}
            className="inline-flex h-9 w-fit items-center gap-2 rounded-full border border-[#D97757]/30 bg-[#D97757]/10 px-3 text-xs font-medium text-[#D97757] transition hover:bg-[#D97757]/15 disabled:opacity-50"
          >
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
            {translating ? t("categories.ai_translating") : t("categories.ai_translate")}
          </button>

          <div className="grid grid-cols-2 gap-3">
            <Field label={t("categories.name_ar")}>
              <input
                value={form.name_ar}
                onChange={(e) => set("name_ar", e.target.value)}
                dir="rtl"
                className={input}
              />
            </Field>
            <Field label={t("categories.name_ckb")}>
              <input
                value={form.name_ckb}
                onChange={(e) => set("name_ckb", e.target.value)}
                dir="rtl"
                className={input}
              />
            </Field>
          </div>
          <Field label={t("categories.slug")} hint={t("categories.slug_hint")}>
            <input
              value={form.slug}
              onChange={(e) => set("slug", slugify(e.target.value))}
              placeholder={form.name ? slugify(form.name) : "category-slug"}
              className={cn(input, "font-mono text-xs")}
            />
          </Field>
          <Field label={t("categories.description")}>
            <textarea
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              rows={2}
              className={cn(input, "py-2")}
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t("categories.icon")} hint={t("categories.icon_hint")}>
              <input
                value={form.icon}
                onChange={(e) => set("icon", e.target.value)}
                className={input}
              />
            </Field>
            <Field label={t("categories.sort_order")}>
              <input
                type="number"
                value={form.sort_order}
                onChange={(e) => set("sort_order", Number(e.target.value) || 0)}
                className={input}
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
          <label className="mt-1 flex items-center gap-2 text-sm text-[#3A3335]">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => set("is_active", e.target.checked)}
              className="h-4 w-4 rounded border-[#E8E2DA] text-[#D97757] focus:ring-[#D97757]"
            />
            {t("categories.is_active")}
          </label>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex h-10 items-center rounded-full border border-[#E8E2DA] bg-white px-4 text-sm font-medium text-[#3A3335] hover:border-[#D97757]/40"
          >
            {t("categories.cancel")}
          </button>
          <button
            type="button"
            disabled={saving || !form.name.trim()}
            onClick={onSave}
            className="inline-flex h-10 items-center rounded-full bg-[#D97757] px-5 text-sm font-medium text-white transition hover:bg-[#c4684a] disabled:opacity-50"
          >
            {saving ? t("categories.saving") : t("categories.save")}
          </button>
        </div>
      </div>
    </div>
  );
}

const input =
  "h-10 w-full rounded-lg border border-[#E8E2DA] bg-white px-3 text-sm text-[#3A3335] placeholder:text-[#8C857D] outline-none focus:border-[#D97757]";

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
      <span className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#8C857D]">
        {label} {required && <span className="text-[#D97757]">*</span>}
      </span>
      <div className="mt-1">{children}</div>
      {hint && <span className="mt-1 block text-[10px] text-[#8C857D]">{hint}</span>}
    </label>
  );
}
