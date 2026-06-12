import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { BadgeCheck, Check, X, Clock, Building2 } from "lucide-react";

import { supabase } from "@/lib/supabase";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_admin/admin/verification")({
  component: AdminVerificationPage,
});

type VendorRow = {
  id: string;
  business_name: string;
  business_type: string;
  city: string | null;
  country: string | null;
  description: string | null;
  verification_status: string;
  created_at: string;
};

function AdminVerificationPage() {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["admin", "vendors", "pending"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("vendors")
        .select("id, business_name, business_type, city, country, description, verification_status, created_at")
        .eq("verification_status", "pending")
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data as VendorRow[];
    },
  });

  const decide = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: "approved" | "rejected" }) => {
      const { error } = await supabase
        .from("vendors")
        .update({ verification_status: status })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_d, vars) => {
      toast.success(vars.status === "approved" ? "Vendor approved" : "Vendor rejected");
      qc.invalidateQueries({ queryKey: ["admin", "vendors", "pending"] });
      qc.invalidateQueries({ queryKey: ["admin", "metrics", "core"] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Failed"),
  });

  const count = q.data?.length ?? 0;

  return (
    <div className="mx-auto max-w-3xl space-y-6">

      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-brand p-6 text-primary-foreground shadow-lg shadow-primary/20 sm:p-8">
        <div className="pointer-events-none absolute -end-12 -top-14 h-44 w-44 rounded-full bg-white/15 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-12 start-1/3 h-36 w-36 rounded-full bg-fuchsia-300/25 blur-2xl" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-overlay [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:20px_20px]" />
        <div className="relative flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest opacity-75">Approvals</p>
            <h1 className="mt-1 text-2xl font-bold sm:text-3xl">Verification Queue</h1>
            <p className="mt-1.5 text-sm opacity-80">Review and approve new vendor applications.</p>
          </div>
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/20">
            <BadgeCheck className="h-6 w-6" />
          </span>
        </div>
        {count > 0 && (
          <div className="relative mt-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1.5 text-xs font-semibold">
              <Clock className="h-3.5 w-3.5" />
              {count} vendor{count === 1 ? "" : "s"} awaiting review
            </span>
          </div>
        )}
      </div>

      {/* Queue */}
      {q.isLoading ? (
        <div className="flex justify-center py-10"><LoadingSpinner /></div>
      ) : count === 0 ? (
        <div className="rounded-3xl border border-dashed border-border/60 bg-muted/20 py-16 text-center">
          <BadgeCheck className="mx-auto h-9 w-9 text-emerald-500/60" />
          <p className="mt-3 text-sm font-medium text-muted-foreground">Queue is empty</p>
          <p className="mt-1 text-xs text-muted-foreground">No vendors waiting for review.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {q.data?.map((v) => (
            <div key={v.id} className="rounded-3xl border border-border/60 bg-card p-5 shadow-sm">
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/12 text-primary">
                  <Building2 className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{v.business_name}</p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span className="rounded-full border border-border bg-muted/40 px-2 py-0.5 font-medium capitalize">
                      {v.business_type}
                    </span>
                    {(v.city || v.country) && (
                      <span>{[v.city, v.country].filter(Boolean).join(", ")}</span>
                    )}
                    <span>Applied {new Date(v.created_at).toLocaleDateString()}</span>
                  </div>
                  {v.description && (
                    <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{v.description}</p>
                  )}
                </div>
              </div>

              <div className="mt-4 flex gap-2 border-t border-border/50 pt-4">
                <button
                  type="button"
                  onClick={() => decide.mutate({ id: v.id, status: "approved" })}
                  disabled={decide.isPending}
                  className={cn(
                    "inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-500/12 px-4 py-2.5 text-sm font-semibold text-emerald-600 transition",
                    "hover:bg-emerald-500/20 disabled:opacity-50",
                  )}
                >
                  <Check className="h-4 w-4" /> Approve
                </button>
                <button
                  type="button"
                  onClick={() => decide.mutate({ id: v.id, status: "rejected" })}
                  disabled={decide.isPending}
                  className={cn(
                    "inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-rose-500/12 px-4 py-2.5 text-sm font-semibold text-rose-600 transition",
                    "hover:bg-rose-500/20 disabled:opacity-50",
                  )}
                >
                  <X className="h-4 w-4" /> Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
