import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { BadgeCheck, Check, X, Clock } from "lucide-react";

import { supabase } from "@/lib/supabase";
import { Card } from "@/components/common/Card";
import { Button } from "@/components/common/Button";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";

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

  return (
    <div className="space-y-4">
      <header className="flex items-center gap-2">
        <BadgeCheck className="h-5 w-5 text-primary" />
        <h1 className="text-2xl font-bold">Verification queue</h1>
        <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-medium text-amber-600">
          <Clock className="h-3 w-3" /> {q.data?.length ?? 0} pending
        </span>
      </header>

      {q.isLoading ? (
        <div className="flex justify-center py-10"><LoadingSpinner /></div>
      ) : q.data?.length === 0 ? (
        <Card className="p-8 text-center text-sm text-muted-foreground">
          No vendors waiting for review.
        </Card>
      ) : (
        <div className="space-y-3">
          {q.data?.map((v) => (
            <Card key={v.id} className="space-y-3 p-4">
              <div>
                <p className="text-base font-semibold">{v.business_name}</p>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  {v.business_type}
                  {(v.city || v.country) && ` · ${[v.city, v.country].filter(Boolean).join(", ")}`}
                </p>
              </div>
              {v.description && (
                <p className="text-sm text-muted-foreground">{v.description}</p>
              )}
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={() => decide.mutate({ id: v.id, status: "approved" })}
                  disabled={decide.isPending}
                >
                  <Check className="me-1 h-4 w-4" /> Approve
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => decide.mutate({ id: v.id, status: "rejected" })}
                  disabled={decide.isPending}
                >
                  <X className="me-1 h-4 w-4" /> Reject
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
