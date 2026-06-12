import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Briefcase, Search, Trash2, Clock, DollarSign, Store, LayoutGrid } from "lucide-react";

import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { cn } from "@/lib/utils";
import {
  adminListServices,
  adminDeleteService,
} from "@/lib/api/admin-control.functions";

export const Route = createFileRoute("/_admin/admin/services")({
  component: AdminServicesPage,
});

type ServiceRow = {
  id: string;
  vendor_id: string;
  name: string;
  description: string | null;
  price: number | null;
  duration: string | null;
  created_at: string;
  vendors: { business_name: string | null; business_type: string | null } | null;
};

type Tone = "primary" | "emerald" | "sky";
const TONES: Record<Tone, string> = {
  primary: "bg-primary/12 text-primary",
  emerald: "bg-emerald-500/12 text-emerald-600",
  sky:     "bg-sky-500/12 text-sky-600",
};

function AdminServicesPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [armedDelete, setArmedDelete] = useState<string | null>(null);

  const q = useQuery({
    queryKey: ["admin", "services"],
    queryFn: async () => (await adminListServices()) as { services: ServiceRow[] },
  });

  const del = useMutation({
    mutationFn: async (id: string) => adminDeleteService({ id }),
    onSuccess: () => {
      toast.success("Service deleted");
      qc.invalidateQueries({ queryKey: ["admin", "services"] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Delete failed"),
  });

  const handleDelete = (id: string) => {
    if (armedDelete === id) {
      del.mutate(id);
      setArmedDelete(null);
    } else {
      setArmedDelete(id);
      setTimeout(() => setArmedDelete((p) => (p === id ? null : p)), 3000);
    }
  };

  const services = q.data?.services ?? [];

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return services;
    return services.filter((s) =>
      [s.name, s.description ?? "", s.vendors?.business_name ?? ""].join(" ").toLowerCase().includes(term),
    );
  }, [services, search]);

  const totalRevenue = useMemo(
    () => services.reduce((sum, s) => sum + (Number(s.price) || 0), 0),
    [services],
  );

  const distinctVendors = new Set(services.map((s) => s.vendor_id)).size;

  const stats: { label: string; value: string; tone: Tone; icon: React.ReactNode }[] = [
    { label: "Services listed",  value: String(services.length), tone: "primary", icon: <Briefcase className="h-5 w-5" /> },
    { label: "Distinct vendors", value: String(distinctVendors),  tone: "emerald", icon: <Store     className="h-5 w-5" /> },
    { label: "Catalog value",    value: `$${totalRevenue.toLocaleString()}`, tone: "sky", icon: <DollarSign className="h-5 w-5" /> },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6">

      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-brand p-6 text-primary-foreground shadow-lg shadow-primary/20 sm:p-8">
        <div className="pointer-events-none absolute -end-12 -top-14 h-44 w-44 rounded-full bg-white/15 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-12 start-1/3 h-36 w-36 rounded-full bg-fuchsia-300/25 blur-2xl" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-overlay [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:20px_20px]" />
        <div className="relative flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest opacity-75">Vendor catalog</p>
            <h1 className="mt-1 text-2xl font-bold sm:text-3xl">Services</h1>
            <p className="mt-1.5 text-sm opacity-80">All service packages listed by vendors.</p>
          </div>
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/20">
            <LayoutGrid className="h-6 w-6" />
          </span>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-3 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-3xl border border-border/60 bg-card p-5 shadow-sm">
            <span className={cn("flex h-11 w-11 items-center justify-center rounded-2xl", TONES[s.tone])}>
              {s.icon}
            </span>
            <p className="mt-4 text-3xl font-bold leading-none">{s.value}</p>
            <p className="mt-1.5 text-xs font-medium text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by service, vendor, or description…"
          className="h-11 w-full rounded-full border border-border/60 bg-card pl-10 pr-4 text-sm shadow-sm outline-none placeholder:text-muted-foreground focus:border-primary transition"
        />
      </div>

      {/* List */}
      {q.isLoading ? (
        <div className="flex justify-center py-16"><LoadingSpinner /></div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border/60 bg-muted/20 py-16 text-center">
          <Briefcase className="mx-auto h-8 w-8 text-muted-foreground/40" />
          <p className="mt-3 text-sm text-muted-foreground">
            {services.length === 0 ? "No services yet." : "No services match your search."}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-border/60 bg-card shadow-sm">
          {filtered.map((s, i) => {
            const isArmed = armedDelete === s.id;
            return (
              <div
                key={s.id}
                className={cn(
                  "group flex items-start gap-3 px-4 py-4 transition hover:bg-muted/30 sm:gap-4",
                  i !== 0 && "border-t border-border/50",
                )}
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/12 text-primary">
                  <Briefcase className="h-5 w-5" />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-semibold">{s.name}</p>
                    {s.vendors?.business_name && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-muted/40 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                        <Store className="h-2.5 w-2.5" />
                        {s.vendors.business_name}
                      </span>
                    )}
                  </div>
                  {s.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{s.description}</p>
                  )}
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
                    {s.price != null && (
                      <span className="inline-flex items-center gap-1">
                        <DollarSign className="h-3 w-3" /> ${Number(s.price).toLocaleString()}
                      </span>
                    )}
                    {s.duration && (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {s.duration}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={del.isPending}
                  onClick={() => handleDelete(s.id)}
                  className={cn(
                    "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition disabled:opacity-50",
                    isArmed
                      ? "border-rose-300 bg-rose-500/12 text-rose-600 hover:bg-rose-500/20"
                      : "border-border/60 bg-card text-muted-foreground hover:border-rose-300 hover:text-rose-600",
                  )}
                >
                  {isArmed ? (
                    "Sure?"
                  ) : (
                    <><Trash2 className="h-3.5 w-3.5" /> Delete</>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
