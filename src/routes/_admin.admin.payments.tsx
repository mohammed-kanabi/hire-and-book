import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CreditCard, TrendingUp, Clock, CheckCircle2 } from "lucide-react";

import { supabase } from "@/lib/supabase";
import { Card } from "@/components/common/Card";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";

export const Route = createFileRoute("/_admin/admin/payments")({
  component: AdminPaymentsPage,
});

type BookingRow = {
  id: string;
  event_date: string;
  status: string;
  total_price: number;
  vendors: { business_name: string } | null;
};

function AdminPaymentsPage() {
  const q = useQuery({
    queryKey: ["admin", "payments"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("bookings")
        .select("id, event_date, status, total_price, vendors(business_name)")
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) throw error;
      return data as unknown as BookingRow[];
    },
  });

  const rows = q.data ?? [];
  const sum = (pred: (r: BookingRow) => boolean) =>
    rows.filter(pred).reduce((acc, r) => acc + Number(r.total_price), 0);

  const totals = {
    gross: sum(() => true),
    confirmed: sum((r) => r.status === "confirmed" || r.status === "completed"),
    pending: sum((r) => r.status === "pending"),
    completed: sum((r) => r.status === "completed"),
  };

  const tiles = [
    { label: "Gross volume", value: totals.gross, icon: <TrendingUp className="h-5 w-5 text-primary" /> },
    { label: "Confirmed", value: totals.confirmed, icon: <CheckCircle2 className="h-5 w-5 text-emerald-600" /> },
    { label: "Pending", value: totals.pending, icon: <Clock className="h-5 w-5 text-amber-600" /> },
    { label: "Completed", value: totals.completed, icon: <CreditCard className="h-5 w-5 text-primary" /> },
  ];

  return (
    <div className="space-y-4">
      <header className="flex items-center gap-2">
        <CreditCard className="h-5 w-5 text-primary" />
        <h1 className="text-2xl font-bold">Payments</h1>
      </header>

      {q.isLoading ? (
        <div className="flex justify-center py-10"><LoadingSpinner /></div>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            {tiles.map((t) => (
              <Card key={t.label} className="p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">{t.label}</p>
                  {t.icon}
                </div>
                <p className="mt-1 text-2xl font-bold">{t.value.toLocaleString()}</p>
              </Card>
            ))}
          </div>

          <h2 className="pt-4 text-sm font-semibold text-muted-foreground">Recent transactions</h2>
          <div className="space-y-2">
            {rows.slice(0, 50).map((b) => (
              <Card key={b.id} className="flex items-center gap-3 p-3 text-sm">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{b.vendors?.business_name ?? "Vendor"}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(b.event_date).toLocaleDateString()} · {b.status}
                  </p>
                </div>
                <span className="font-semibold">{Number(b.total_price).toLocaleString()}</span>
              </Card>
            ))}
            {rows.length === 0 && (
              <p className="py-6 text-center text-sm text-muted-foreground">No transactions yet.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
