import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Briefcase, Search, Trash2, Clock, DollarSign, Store } from "lucide-react";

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

function AdminServicesPage() {
  const qc = useQueryClient();
  const listFn = useServerFn(adminListServices);
  const deleteFn = useServerFn(adminDeleteService);
  const [search, setSearch] = useState("");
  const [pending, setPending] = useState<string | null>(null);

  const q = useQuery({
    queryKey: ["admin", "services"],
    queryFn: async () => (await listFn()) as { services: ServiceRow[] },
  });

  const del = useMutation({
    mutationFn: async (id: string) => deleteFn({ data: { id } }),
    onMutate: (id) => setPending(id),
    onSettled: () => setPending(null),
    onSuccess: () => {
      toast.success("Service deleted");
      qc.invalidateQueries({ queryKey: ["admin", "services"] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Delete failed"),
  });

  const services = q.data?.services ?? [];

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return services;
    return services.filter((s) =>
      [s.name, s.description ?? "", s.vendors?.business_name ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(term),
    );
  }, [services, search]);

  const totalRevenue = useMemo(
    () => services.reduce((sum, s) => sum + (Number(s.price) || 0), 0),
    [services],
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8C857D]">
            Vendor catalog
          </p>
          <h1
            className="mt-1 text-3xl text-[#3A3335]"
            style={{ fontFamily: "'Newsreader', serif", fontStyle: "italic" }}
          >
            Services
          </h1>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-[#E8E2DA] bg-white px-3 py-1.5 text-xs text-[#8C857D]">
          <Briefcase className="h-3.5 w-3.5 text-[#D97757]" strokeWidth={1.5} />
          {services.length} total
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatTile label="Services listed" value={String(services.length)} tone="ink" />
        <StatTile
          label="Distinct vendors"
          value={String(new Set(services.map((s) => s.vendor_id)).size)}
          tone="muted"
        />
        <StatTile
          label="Catalog value"
          value={`$${totalRevenue.toLocaleString()}`}
          tone="clay"
        />
      </div>

      {/* Toolbar */}
      <div className="relative">
        <Search
          className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C857D]"
          strokeWidth={1.5}
        />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by service, vendor, or description…"
          className="h-10 w-full rounded-full border border-[#E8E2DA] bg-white pl-9 pr-3 text-sm text-[#3A3335] placeholder:text-[#8C857D] outline-none focus:border-[#D97757]"
        />
      </div>

      {/* List */}
      {q.isLoading ? (
        <div className="flex justify-center py-16">
          <LoadingSpinner />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#E8E2DA] bg-[#FAF7F2] py-16 text-center">
          <Briefcase
            className="mx-auto h-8 w-8 text-[#8C857D]"
            strokeWidth={1.5}
          />
          <p className="mt-3 text-sm text-[#8C857D]">
            {services.length === 0 ? "No services yet." : "No services match your search."}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#E8E2DA] bg-[#FAF7F2]">
          {filtered.map((s, i) => (
            <div
              key={s.id}
              className={cn(
                "group flex items-start gap-4 px-4 py-4 transition hover:bg-white sm:px-5",
                i !== 0 && "border-t border-[#E8E2DA]",
              )}
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white ring-2 ring-[#E8E2DA]">
                <Briefcase className="h-4 w-4 text-[#D97757]" strokeWidth={1.5} />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate text-sm font-semibold text-[#3A3335]">
                    {s.name}
                  </p>
                  {s.vendors?.business_name && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#E8E2DA] bg-white px-2 py-0.5 text-[10px] font-medium text-[#8C857D]">
                      <Store className="h-2.5 w-2.5" strokeWidth={1.5} />
                      {s.vendors.business_name}
                    </span>
                  )}
                </div>
                {s.description && (
                  <p className="mt-1 line-clamp-2 text-xs text-[#8C857D]">
                    {s.description}
                  </p>
                )}
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#8C857D]">
                  {s.price != null && (
                    <span className="inline-flex items-center gap-1">
                      <DollarSign className="h-3 w-3" strokeWidth={1.5} />
                      ${Number(s.price).toLocaleString()}
                    </span>
                  )}
                  {s.duration && (
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" strokeWidth={1.5} />
                      {s.duration}
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                disabled={pending === s.id}
                onClick={() => {
                  if (
                    window.confirm(
                      `Delete service "${s.name}"? This cannot be undone.`,
                    )
                  ) {
                    del.mutate(s.id);
                  }
                }}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-[#E8E2DA] bg-white px-3 text-xs font-medium text-[#3A3335] transition hover:border-[#D97757]/40 hover:text-[#D97757] disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                {pending === s.id ? "Deleting…" : "Delete"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function StatTile({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "ink" | "muted" | "clay";
}) {
  const valueColor =
    tone === "clay"
      ? "text-[#D97757]"
      : tone === "muted"
        ? "text-[#8C857D]"
        : "text-[#3A3335]";
  return (
    <div className="rounded-2xl border border-[#E8E2DA] bg-[#FAF7F2] p-4 transition hover:border-[#D97757]/40 hover:bg-white">
      <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#8C857D]">
        {label}
      </p>
      <p
        className={cn("mt-2 text-3xl", valueColor)}
        style={{ fontFamily: "'Newsreader', serif", fontStyle: "italic" }}
      >
        {value}
      </p>
    </div>
  );
}
