import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Store,
  Search,
  Plus,
  Star,
  StarOff,
  Pencil,
  Trash2,
  MapPin,
  SlidersHorizontal,
  ChevronDown,
  X,
  Camera,
  BadgeCheck,
  Clock,
  XCircle,
  type LucideIcon,
} from "lucide-react";

import { supabase } from "@/lib/supabase";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { ImageUploader } from "@/components/common/ImageUploader";
import type { BusinessType, Vendor, VerificationStatus } from "@/@types/database.types";

export const Route = createFileRoute("/_admin/admin/vendors")({
  component: AdminVendorsPage,
});

/* ─── Constants ──────────────────────────────────────────────── */

const BUSINESS_TYPES: BusinessType[] = [
  "venue", "photography", "catering", "decoration", "entertainment", "other",
];

const VERIFICATION_STATUSES: VerificationStatus[] = ["pending", "approved", "rejected"];

const STATUS_FILTERS: ("all" | VerificationStatus)[] = ["all", "pending", "approved", "rejected"];

/* ─── Visual config ──────────────────────────────────────────── */

type Tone = "primary" | "violet" | "emerald" | "amber" | "rose" | "sky";

const TONE_CLASSES: Record<Tone, string> = {
  primary: "bg-primary/12 text-primary",
  violet:  "bg-violet-500/12 text-violet-600",
  emerald: "bg-emerald-500/12 text-emerald-600",
  amber:   "bg-amber-500/15 text-amber-600",
  rose:    "bg-rose-500/12 text-rose-600",
  sky:     "bg-sky-500/12 text-sky-600",
};

const STATUS_META: Record<VerificationStatus, { label: string; pill: string; dot: string; Icon: LucideIcon }> = {
  approved: {
    label: "Approved",
    pill: "bg-emerald-500/12 text-emerald-600 border-emerald-500/20",
    dot: "bg-emerald-500",
    Icon: BadgeCheck,
  },
  pending: {
    label: "Pending",
    pill: "bg-amber-500/12 text-amber-600 border-amber-500/20",
    dot: "bg-amber-500",
    Icon: Clock,
  },
  rejected: {
    label: "Rejected",
    pill: "bg-rose-500/12 text-rose-600 border-rose-500/20",
    dot: "bg-rose-500",
    Icon: XCircle,
  },
};

const TYPE_TONE: Record<BusinessType, Tone> = {
  venue: "primary",
  photography: "violet",
  catering: "amber",
  decoration: "rose",
  entertainment: "sky",
  other: "emerald",
};

const TYPE_LABELS: Record<BusinessType, string> = {
  venue: "Venue",
  photography: "Photography",
  catering: "Catering",
  decoration: "Decoration",
  entertainment: "Entertainment",
  other: "Other",
};

/* ─── Form state ─────────────────────────────────────────────── */

type VendorForm = {
  business_name: string;
  business_type: BusinessType;
  description: string;
  city: string;
  country: string;
  cover_image_url: string;
  is_featured: boolean;
  verification_status: VerificationStatus;
};

const emptyForm = (): VendorForm => ({
  business_name: "",
  business_type: "venue",
  description: "",
  city: "",
  country: "",
  cover_image_url: "",
  is_featured: false,
  verification_status: "approved",
});

/* ─── Page ───────────────────────────────────────────────────── */

function AdminVendorsPage() {
  const qc = useQueryClient();
  const { user } = useAuth();

  /* UI state */
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | VerificationStatus>("all");
  const [typeFilter, setTypeFilter] = useState<"all" | BusinessType>("all");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "name" | "rating">("newest");
  const [armedDelete, setArmedDelete] = useState<string | null>(null);

  /* Sheet / drawer state */
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<Vendor | null>(null);
  const [form, setForm] = useState<VendorForm>(emptyForm());

  /* ── Query ── */
  const vendorsQ = useQuery({
    queryKey: ["admin-vendors"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("vendors")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Vendor[];
    },
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["admin-vendors"] });
    qc.invalidateQueries({ queryKey: ["vendors"] });
    qc.invalidateQueries({ queryKey: ["vendor-stats"] });
    qc.invalidateQueries({ queryKey: ["admin", "metrics", "core"] });
  };

  /* ── Mutations ── */
  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!form.business_name.trim()) throw new Error("Business name is required");
      const patch = {
        business_name: form.business_name.trim(),
        business_type: form.business_type,
        description: form.description.trim() || null,
        city: form.city.trim() || null,
        country: form.country.trim() || null,
        cover_image_url: form.cover_image_url.trim() || null,
        is_featured: form.is_featured,
        verification_status: form.verification_status,
      };
      if (editing) {
        const { error } = await supabase.from("vendors").update(patch).eq("id", editing.id);
        if (error) throw error;
      } else {
        if (!user) throw new Error("Not authenticated");
        const { error } = await supabase.from("vendors").insert({ ...patch, user_id: user.id });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      toast.success(editing ? "Vendor updated" : "Vendor created");
      closeSheet();
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const toggleFeatured = useMutation({
    mutationFn: async (v: Vendor) => {
      const { error } = await supabase
        .from("vendors")
        .update({ is_featured: !v.is_featured })
        .eq("id", v.id);
      if (error) throw error;
    },
    onSuccess: invalidate,
    onError: (e: Error) => toast.error(e.message),
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: VerificationStatus }) => {
      const { error } = await supabase
        .from("vendors")
        .update({ verification_status: status })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Status updated"); invalidate(); },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("vendors").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Vendor removed"); setArmedDelete(null); invalidate(); },
    onError: (e: Error) => toast.error(e.message),
  });

  /* ── Sheet helpers ── */
  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm());
    setSheetOpen(true);
  };

  const openEdit = (v: Vendor) => {
    setEditing(v);
    setForm({
      business_name: v.business_name,
      business_type: v.business_type,
      description: v.description ?? "",
      city: v.city ?? "",
      country: v.country ?? "",
      cover_image_url: v.cover_image_url ?? "",
      is_featured: v.is_featured,
      verification_status: v.verification_status,
    });
    setSheetOpen(true);
  };

  const closeSheet = () => { setSheetOpen(false); setEditing(null); };

  /* ── Delete two-tap ── */
  const handleDelete = (id: string) => {
    if (armedDelete === id) {
      deleteMutation.mutate(id);
    } else {
      setArmedDelete(id);
      setTimeout(() => setArmedDelete((p) => (p === id ? null : p)), 3000);
    }
  };

  /* ── Derived ── */
  const rows = vendorsQ.data ?? [];

  const counts = useMemo(() => ({
    total: rows.length,
    approved: rows.filter((v) => v.verification_status === "approved").length,
    pending: rows.filter((v) => v.verification_status === "pending").length,
    rejected: rows.filter((v) => v.verification_status === "rejected").length,
  }), [rows]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    let out = rows.filter((v) => {
      if (statusFilter !== "all" && v.verification_status !== statusFilter) return false;
      if (typeFilter !== "all" && v.business_type !== typeFilter) return false;
      if (!term) return true;
      return (
        v.business_name.toLowerCase().includes(term) ||
        (v.city ?? "").toLowerCase().includes(term) ||
        (v.country ?? "").toLowerCase().includes(term)
      );
    });
    out = [...out].sort((a, b) => {
      if (sortBy === "name") return a.business_name.localeCompare(b.business_name);
      if (sortBy === "rating") return Number(b.rating) - Number(a.rating);
      const da = new Date(a.created_at).getTime();
      const db = new Date(b.created_at).getTime();
      return sortBy === "newest" ? db - da : da - db;
    });
    return out;
  }, [rows, search, statusFilter, typeFilter, sortBy]);

  /* ─── Render ─────────────────────────────────────────────── */
  return (
    <div className="mx-auto max-w-5xl space-y-6">

      {/* ── Hero banner ── */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-brand p-6 text-primary-foreground shadow-lg shadow-primary/20 sm:p-8">
        <div className="pointer-events-none absolute -end-12 -top-14 h-44 w-44 rounded-full bg-white/15 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-12 start-1/3 h-36 w-36 rounded-full bg-fuchsia-300/25 blur-2xl" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-overlay [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:20px_20px]" />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest opacity-80">Admin · Manage</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Vendors</h1>
            <p className="mt-1.5 max-w-md text-sm opacity-85">
              Manage listings, toggle featured status, and control verification.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2.5 text-sm font-semibold ring-1 ring-white/30 backdrop-blur-md transition hover:bg-white/25"
          >
            <Plus className="h-4 w-4" /> Add vendor
          </button>
        </div>
      </div>

      {/* ── Stat cards ── */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <StatCard label="Total" value={counts.total} tone="primary" icon={Store} />
        <StatCard label="Approved" value={counts.approved} tone="emerald" icon={BadgeCheck} />
        <StatCard label="Pending" value={counts.pending} tone="amber" icon={Clock} />
        <StatCard label="Rejected" value={counts.rejected} tone="rose" icon={XCircle} />
      </div>

      {/* ── Toolbar ── */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Search */}
        <div className="relative min-w-[180px] flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" strokeWidth={1.75} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, city…"
            className="h-10 w-full rounded-full border border-border/60 bg-card pl-10 pr-4 text-sm outline-none placeholder:text-muted-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
          />
        </div>

        {/* Status filter */}
        <div className="flex items-center gap-1 rounded-full border border-border/60 bg-card p-1">
          {STATUS_FILTERS.map((s) => {
            const active = statusFilter === s;
            return (
              <button
                key={s}
                type="button"
                onClick={() => setStatusFilter(s)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-semibold capitalize transition-all",
                  active
                    ? "bg-gradient-brand text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {s}
              </button>
            );
          })}
        </div>

        {/* Business type filter */}
        <div className="relative">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as "all" | BusinessType)}
            className="h-10 cursor-pointer appearance-none rounded-full border border-border/60 bg-card pl-3.5 pr-8 text-xs font-semibold capitalize text-foreground transition hover:border-primary/40 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
          >
            <option value="all">All types</option>
            {BUSINESS_TYPES.map((t) => (
              <option key={t} value={t}>{TYPE_LABELS[t]}</option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" strokeWidth={2} />
        </div>

        {/* Sort */}
        <button
          type="button"
          onClick={() =>
            setSortBy((s) =>
              s === "newest" ? "oldest" : s === "oldest" ? "name" : s === "name" ? "rating" : "newest",
            )
          }
          className="flex h-10 items-center gap-2 rounded-full border border-border/60 bg-card px-3.5 text-xs font-semibold text-foreground transition hover:border-primary/40"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-primary" strokeWidth={2} />
          {{ newest: "Newest", oldest: "Oldest", name: "Name A–Z", rating: "Top rated" }[sortBy]}
        </button>
      </div>

      {/* ── Vendor list ── */}
      {vendorsQ.isLoading ? (
        <div className="flex justify-center py-20"><LoadingSpinner /></div>
      ) : filtered.length === 0 ? (
        <EmptyState hasRows={rows.length > 0} onAdd={openCreate} />
      ) : (
        <div className="overflow-hidden rounded-3xl border border-border/60 bg-card shadow-sm">
          {filtered.map((v, i) => (
            <VendorRow
              key={v.id}
              vendor={v}
              isFirst={i === 0}
              isArmed={armedDelete === v.id}
              isDeleting={deleteMutation.isPending && armedDelete === v.id}
              isTogglingFeatured={toggleFeatured.isPending}
              isUpdatingStatus={updateStatus.isPending}
              onEdit={() => openEdit(v)}
              onToggleFeatured={() => toggleFeatured.mutate(v)}
              onStatusChange={(status) => updateStatus.mutate({ id: v.id, status })}
              onDelete={() => handleDelete(v.id)}
            />
          ))}
        </div>
      )}

      {filtered.length > 0 && (
        <p className="text-center text-xs text-muted-foreground">
          Showing {filtered.length} of {rows.length} vendors
        </p>
      )}

      {/* ── Edit / Create sheet ── */}
      {sheetOpen && (
        <VendorSheet
          editing={editing}
          form={form}
          setForm={setForm}
          isSaving={saveMutation.isPending}
          userId={user?.id}
          onSave={() => saveMutation.mutate()}
          onClose={closeSheet}
        />
      )}
    </div>
  );
}

/* ─── Vendor row ─────────────────────────────────────────────── */

function VendorRow({
  vendor: v,
  isFirst,
  isArmed,
  isDeleting,
  isTogglingFeatured,
  isUpdatingStatus,
  onEdit,
  onToggleFeatured,
  onStatusChange,
  onDelete,
}: {
  vendor: Vendor;
  isFirst: boolean;
  isArmed: boolean;
  isDeleting: boolean;
  isTogglingFeatured: boolean;
  isUpdatingStatus: boolean;
  onEdit: () => void;
  onToggleFeatured: () => void;
  onStatusChange: (s: VerificationStatus) => void;
  onDelete: () => void;
}) {
  const status = v.verification_status as VerificationStatus;
  const statusMeta = STATUS_META[status];
  const typeTone = TYPE_TONE[v.business_type as BusinessType] ?? "primary";
  const location = [v.city, v.country].filter(Boolean).join(", ");
  const rating = Number(v.rating);

  return (
    <div
      className={cn(
        "group flex flex-col gap-3 px-4 py-4 transition-colors hover:bg-muted/30 sm:flex-row sm:items-center sm:gap-4 sm:px-5",
        !isFirst && "border-t border-border/50",
      )}
    >
      {/* ── Cover image ── */}
      <div className="relative h-16 w-24 shrink-0 self-start overflow-hidden rounded-2xl bg-muted sm:self-auto">
        {v.cover_image_url ? (
          <img src={v.cover_image_url} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className={cn("flex h-full w-full items-center justify-center", TONE_CLASSES[typeTone])}>
            <Store className="h-5 w-5 opacity-60" strokeWidth={1.75} />
          </div>
        )}
        {v.is_featured && (
          <span className="absolute left-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-amber-400 shadow-sm">
            <Star className="h-3 w-3 fill-white text-white" strokeWidth={2} />
          </span>
        )}
      </div>

      {/* ── Identity ── */}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <p className="text-sm font-bold text-foreground">{v.business_name}</p>

          {/* Status pill */}
          <span className={cn(
            "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold",
            statusMeta.pill,
          )}>
            <span className={cn("h-1.5 w-1.5 rounded-full", statusMeta.dot)} />
            {statusMeta.label}
          </span>

          {/* Type badge */}
          <span className={cn(
            "rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize",
            TONE_CLASSES[typeTone],
          )}>
            {TYPE_LABELS[v.business_type as BusinessType] ?? v.business_type}
          </span>
        </div>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {location && (
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3 shrink-0" strokeWidth={1.75} />
              {location}
            </span>
          )}
          {rating > 0 && (
            <span className="flex items-center gap-0.5">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" strokeWidth={0} />
              <span className="font-semibold text-foreground">{rating.toFixed(1)}</span>
              <span className="text-muted-foreground">({v.total_reviews})</span>
            </span>
          )}
        </div>
      </div>

      {/* ── Actions ── */}
      <div className="flex shrink-0 flex-wrap items-center gap-2 self-start sm:self-auto">
        {/* Quick status select */}
        <div className="relative">
          <select
            value={v.verification_status}
            disabled={isUpdatingStatus}
            onChange={(e) => onStatusChange(e.target.value as VerificationStatus)}
            className="h-9 cursor-pointer appearance-none rounded-xl border border-border/60 bg-card pl-3 pr-7 text-xs font-semibold capitalize transition hover:border-primary/40 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 disabled:opacity-50"
          >
            {VERIFICATION_STATUSES.map((s) => (
              <option key={s} value={s}>{STATUS_META[s].label}</option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" strokeWidth={2} />
        </div>

        {/* Featured toggle */}
        <button
          type="button"
          onClick={onToggleFeatured}
          disabled={isTogglingFeatured}
          title={v.is_featured ? "Remove from featured" : "Mark as featured"}
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-xl border transition",
            v.is_featured
              ? "border-amber-400/40 bg-amber-50 text-amber-500 dark:bg-amber-500/10"
              : "border-border/60 bg-card text-muted-foreground hover:border-amber-400/50 hover:text-amber-500",
          )}
        >
          {v.is_featured ? (
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" strokeWidth={0} />
          ) : (
            <StarOff className="h-4 w-4" strokeWidth={1.75} />
          )}
        </button>

        {/* Edit */}
        <button
          type="button"
          onClick={onEdit}
          title="Edit vendor"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-border/60 bg-card text-muted-foreground transition hover:border-primary/40 hover:text-primary"
        >
          <Pencil className="h-4 w-4" strokeWidth={1.75} />
        </button>

        {/* Delete — two-tap confirm */}
        <button
          type="button"
          onClick={onDelete}
          title={isArmed ? "Click again to confirm delete" : "Delete vendor"}
          className={cn(
            "flex h-9 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-semibold transition",
            isArmed
              ? "border-rose-500/40 bg-rose-50 text-rose-600 dark:bg-rose-500/10"
              : "border-border/60 bg-card text-muted-foreground hover:border-rose-400/50 hover:text-rose-500",
          )}
        >
          {isDeleting ? (
            <LoadingSpinner className="h-3.5 w-3.5" />
          ) : (
            <Trash2 className="h-3.5 w-3.5" strokeWidth={isArmed ? 2.25 : 1.75} />
          )}
          {isArmed && <span>Sure?</span>}
        </button>
      </div>
    </div>
  );
}

/* ─── Vendor sheet ───────────────────────────────────────────── */

function VendorSheet({
  editing,
  form,
  setForm,
  isSaving,
  userId,
  onSave,
  onClose,
}: {
  editing: Vendor | null;
  form: VendorForm;
  setForm: (f: VendorForm) => void;
  isSaving: boolean;
  userId: string | undefined;
  onSave: () => void;
  onClose: () => void;
}) {
  const set = <K extends keyof VendorForm>(k: K, v: VendorForm[K]) =>
    setForm({ ...form, [k]: v });

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      {/* Panel */}
      <div className="fixed inset-y-0 end-0 z-50 flex w-full max-w-lg flex-col bg-card shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border/60 px-5 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              {editing ? "Edit vendor" : "New vendor"}
            </p>
            <h2 className="mt-0.5 text-base font-bold text-foreground">
              {editing ? editing.business_name : "Create a vendor listing"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-border/60 text-muted-foreground transition hover:text-foreground"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          {/* Cover image */}
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Cover image
            </label>
            <div className="overflow-hidden rounded-2xl border border-border/60">
              <ImageUploader
                value={form.cover_image_url}
                onChange={(url) => set("cover_image_url", url)}
                bucket="covers"
                folder={userId ?? "shared"}
                aspect="wide"
              />
            </div>
            {!form.cover_image_url && (
              <p className="mt-1.5 flex items-center gap-1 text-xs text-muted-foreground">
                <Camera className="h-3.5 w-3.5" strokeWidth={1.75} />
                Recommended: 1200 × 675 px (16:9)
              </p>
            )}
          </div>

          {/* Business name */}
          <FormField label="Business name" required>
            <input
              value={form.business_name}
              onChange={(e) => set("business_name", e.target.value)}
              maxLength={120}
              placeholder="e.g. Golden Gate Photography"
              className="h-10 w-full rounded-xl border border-border/60 bg-muted/40 px-3.5 text-sm outline-none placeholder:text-muted-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
            />
          </FormField>

          {/* Category + Status */}
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Category">
              <div className="relative">
                <select
                  value={form.business_type}
                  onChange={(e) => set("business_type", e.target.value as BusinessType)}
                  className="h-10 w-full cursor-pointer appearance-none rounded-xl border border-border/60 bg-muted/40 pl-3.5 pr-8 text-sm capitalize outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
                >
                  {BUSINESS_TYPES.map((t) => (
                    <option key={t} value={t}>{TYPE_LABELS[t]}</option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" strokeWidth={2} />
              </div>
            </FormField>

            <FormField label="Status">
              <div className="relative">
                <select
                  value={form.verification_status}
                  onChange={(e) => set("verification_status", e.target.value as VerificationStatus)}
                  className="h-10 w-full cursor-pointer appearance-none rounded-xl border border-border/60 bg-muted/40 pl-3.5 pr-8 text-sm capitalize outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
                >
                  {VERIFICATION_STATUSES.map((s) => (
                    <option key={s} value={s}>{STATUS_META[s].label}</option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" strokeWidth={2} />
              </div>
            </FormField>
          </div>

          {/* City + Country */}
          <div className="grid grid-cols-2 gap-3">
            <FormField label="City">
              <input
                value={form.city}
                onChange={(e) => set("city", e.target.value)}
                maxLength={80}
                placeholder="e.g. Dubai"
                className="h-10 w-full rounded-xl border border-border/60 bg-muted/40 px-3.5 text-sm outline-none placeholder:text-muted-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
              />
            </FormField>
            <FormField label="Country">
              <input
                value={form.country}
                onChange={(e) => set("country", e.target.value)}
                maxLength={80}
                placeholder="e.g. UAE"
                className="h-10 w-full rounded-xl border border-border/60 bg-muted/40 px-3.5 text-sm outline-none placeholder:text-muted-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
              />
            </FormField>
          </div>

          {/* Description */}
          <FormField label="Description">
            <textarea
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              maxLength={600}
              rows={4}
              placeholder="Brief description of this vendor's services…"
              className="w-full resize-none rounded-xl border border-border/60 bg-muted/40 px-3.5 py-2.5 text-sm outline-none placeholder:text-muted-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
            />
            <p className="mt-1 text-right text-[10px] text-muted-foreground">
              {form.description.length}/600
            </p>
          </FormField>

          {/* Featured toggle */}
          <div className="flex items-center justify-between rounded-2xl border border-border/60 bg-muted/30 px-4 py-3.5">
            <div>
              <p className="text-sm font-semibold text-foreground">Featured on homepage</p>
              <p className="text-xs text-muted-foreground">Shown in Editor's Picks section</p>
            </div>
            <button
              type="button"
              onClick={() => set("is_featured", !form.is_featured)}
              className={cn(
                "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-primary/40 focus:ring-offset-2",
                form.is_featured ? "bg-gradient-brand" : "bg-muted",
              )}
              role="switch"
              aria-checked={form.is_featured}
            >
              <span
                className={cn(
                  "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition-transform",
                  form.is_featured ? "translate-x-5" : "translate-x-0",
                )}
              />
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-border/60 px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-xl border border-border/60 bg-card px-4 text-sm font-semibold text-foreground transition hover:bg-muted"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={isSaving || !form.business_name.trim()}
            className="flex h-10 items-center gap-2 rounded-xl bg-gradient-brand px-5 text-sm font-semibold text-primary-foreground shadow-sm shadow-primary/25 transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSaving && <LoadingSpinner className="h-4 w-4" />}
            {editing ? "Save changes" : "Create vendor"}
          </button>
        </div>
      </div>
    </>
  );
}

/* ─── Stat card ──────────────────────────────────────────────── */

function StatCard({
  label, value, tone, icon: Icon,
}: {
  label: string; value: number; tone: Tone; icon: LucideIcon;
}) {
  return (
    <div className="overflow-hidden rounded-3xl border border-border/60 bg-card p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
      <span className={cn("flex h-10 w-10 items-center justify-center rounded-2xl", TONE_CLASSES[tone])}>
        <Icon className="h-5 w-5" strokeWidth={2} />
      </span>
      <p className="mt-4 text-3xl font-bold leading-none tracking-tight">{value}</p>
      <p className="mt-1.5 text-xs font-medium text-muted-foreground">{label}</p>
    </div>
  );
}

/* ─── Empty state ────────────────────────────────────────────── */

function EmptyState({ hasRows, onAdd }: { hasRows: boolean; onAdd: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-border/60 bg-card/50 py-20 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
        <Store className="h-7 w-7" strokeWidth={1.5} />
      </span>
      <p className="text-base font-semibold text-foreground">
        {hasRows ? "No vendors match" : "No vendors yet"}
      </p>
      <p className="max-w-xs text-sm text-muted-foreground">
        {hasRows
          ? "Try adjusting your search or filters."
          : "Create the first vendor listing to get started."}
      </p>
      {!hasRows && (
        <button
          type="button"
          onClick={onAdd}
          className="mt-2 inline-flex items-center gap-2 rounded-full bg-gradient-brand px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm shadow-primary/25 transition hover:opacity-90"
        >
          <Plus className="h-4 w-4" /> Add first vendor
        </button>
      )}
    </div>
  );
}

/* ─── Form field ─────────────────────────────────────────────── */

function FormField({
  label, required, children,
}: {
  label: string; required?: boolean; children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        {label}
        {required && <span className="ml-0.5 text-rose-500">*</span>}
      </label>
      {children}
    </div>
  );
}
