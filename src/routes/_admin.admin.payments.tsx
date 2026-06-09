import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Wallet,
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle,
  UserCheck,
  Receipt,
  Calculator,
} from "lucide-react";

import { supabase } from "@/lib/supabase";
import { Card } from "@/components/common/Card";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_admin/admin/payments")({
  head: () => ({ meta: [{ title: "Wallet — Admin" }] }),
  component: AdminWalletPage,
});

type BookingRow = {
  id: string;
  customer_id: string;
  event_date: string;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  total_price: number;
  created_at: string;
  vendors: { business_name: string | null } | null;
};

const STATUS_STYLES: Record<BookingRow["status"], string> = {
  pending: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200",
  confirmed: "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-200",
  completed: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200",
  cancelled: "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-200",
};

function money(n: number) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

const STATUSES: BookingRow["status"][] = ["pending", "confirmed", "completed", "cancelled"];

function AdminWalletPage() {
  const q = useQuery({
    queryKey: ["admin", "wallet"],
    queryFn: async () => {
      // Page through ALL bookings (Supabase caps each request at 1000 rows)
      const pageSize = 1000;
      let from = 0;
      const all: BookingRow[] = [];
      // eslint-disable-next-line no-constant-condition
      while (true) {
        const { data, error } = await supabase
          .from("bookings")
          .select(
            "id, customer_id, event_date, status, total_price, created_at, vendors(business_name)",
          )
          .order("created_at", { ascending: false })
          .range(from, from + pageSize - 1);
        if (error) throw error;
        const batch = (data ?? []) as unknown as BookingRow[];
        all.push(...batch);
        if (batch.length < pageSize) break;
        from += pageSize;
      }
      return all;
    },
  });

  // Backend cross-check: ask Postgres directly for counts per status
  const check = useQuery({
    queryKey: ["admin", "wallet", "check"],
    queryFn: async () => {
      const results = await Promise.all(
        STATUSES.map(async (s) => {
          const { count, error } = await supabase
            .from("bookings")
            .select("id", { count: "exact", head: true })
            .eq("status", s as never);
          if (error) throw error;
          return [s, count ?? 0] as const;
        }),
      );
      const { count: total, error: totalErr } = await supabase
        .from("bookings")
        .select("id", { count: "exact", head: true });
      if (totalErr) throw totalErr;
      return {
        total: total ?? 0,
        byStatus: Object.fromEntries(results) as Record<BookingRow["status"], number>,
      };
    },
  });

  const rows = q.data ?? [];

  const totalsByStatus = rows.reduce(
    (acc, r) => {
      const v = Number(r.total_price) || 0;
      acc[r.status].count += 1;
      acc[r.status].sum += v;
      return acc;
    },
    {
      pending: { count: 0, sum: 0 },
      confirmed: { count: 0, sum: 0 },
      completed: { count: 0, sum: 0 },
      cancelled: { count: 0, sum: 0 },
    },
  );

  const earned = totalsByStatus.completed.sum;
  const upcoming = totalsByStatus.confirmed.sum;
  const pipeline = earned + upcoming;
  const pendingValue = totalsByStatus.pending.sum;
  const servedCustomerIds = new Set(
    rows
      .filter((r) => r.status === "completed" || r.status === "confirmed")
      .map((r) => r.customer_id),
  );
  const paidBookings = totalsByStatus.completed.count + totalsByStatus.confirmed.count;
  const avgBooking = paidBookings ? pipeline / paidBookings : 0;

  const tiles = [
    {
      label: "Money collected",
      hint: "Sum of completed bookings",
      value: money(earned),
      icon: <Wallet className="h-5 w-5 text-emerald-600" />,
    },
    {
      label: "Upcoming revenue",
      hint: "Confirmed but not yet completed",
      value: money(upcoming),
      icon: <TrendingUp className="h-5 w-5 text-sky-600" />,
    },
    {
      label: "Pending value",
      hint: "Awaiting vendor confirmation",
      value: money(pendingValue),
      icon: <Clock className="h-5 w-5 text-amber-600" />,
    },
    {
      label: "Customers served",
      hint: "Unique buyers (confirmed + completed)",
      value: servedCustomerIds.size.toLocaleString(),
      icon: <UserCheck className="h-5 w-5 text-primary" />,
    },
    {
      label: "Paid bookings",
      hint: "Confirmed + completed count",
      value: paidBookings.toLocaleString(),
      icon: <Receipt className="h-5 w-5 text-primary" />,
    },
    {
      label: "Avg ticket size",
      hint: "Pipeline ÷ paid bookings",
      value: money(avgBooking),
      icon: <Calculator className="h-5 w-5 text-primary" />,
    },
  ];

  // Top vendors by money collected
  const byVendor = new Map<string, { name: string; revenue: number; bookings: number }>();
  for (const r of rows) {
    if (r.status !== "completed" && r.status !== "confirmed") continue;
    const name = r.vendors?.business_name ?? "Unknown vendor";
    const cur = byVendor.get(name) ?? { name, revenue: 0, bookings: 0 };
    cur.revenue += Number(r.total_price) || 0;
    cur.bookings += 1;
    byVendor.set(name, cur);
  }
  const topVendors = Array.from(byVendor.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Finance</p>
        <h1 className="text-3xl font-bold">Wallet</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          How many users took a service and how much money the platform collected.
        </p>
      </header>

      {q.isLoading ? (
        <div className="flex justify-center py-10">
          <LoadingSpinner />
        </div>
      ) : q.error ? (
        <Card className="p-4 text-sm text-rose-700">
          Couldn't load wallet data. {(q.error as Error).message}
        </Card>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {tiles.map((t) => (
              <Card key={t.label} className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm text-muted-foreground">{t.label}</p>
                    <p className="mt-1 text-2xl font-bold">{t.value}</p>
                  </div>
                  <span className="rounded-full bg-accent/40 p-2">{t.icon}</span>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">{t.hint}</p>
              </Card>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className="space-y-3">
              <h2 className="text-sm font-semibold text-muted-foreground">
                Breakdown by status
              </h2>
              <Card className="divide-y divide-border">
                {(Object.keys(totalsByStatus) as BookingRow["status"][]).map((s) => (
                  <div key={s} className="flex items-center justify-between p-3 text-sm">
                    <span className="flex items-center gap-2 capitalize">
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-xs font-medium capitalize",
                          STATUS_STYLES[s],
                        )}
                      >
                        {s}
                      </span>
                      <span className="text-muted-foreground">
                        {totalsByStatus[s].count} bookings
                      </span>
                    </span>
                    <span className="font-semibold">{money(totalsByStatus[s].sum)}</span>
                  </div>
                ))}
              </Card>
            </section>

            <section className="space-y-3">
              <h2 className="text-sm font-semibold text-muted-foreground">
                Top vendors by money collected
              </h2>
              <Card className="divide-y divide-border">
                {topVendors.length === 0 ? (
                  <p className="p-4 text-sm text-muted-foreground">No paid bookings yet.</p>
                ) : (
                  topVendors.map((v) => (
                    <div key={v.name} className="flex items-center justify-between p-3 text-sm">
                      <div className="min-w-0">
                        <p className="truncate font-medium">{v.name}</p>
                        <p className="text-xs text-muted-foreground">{v.bookings} bookings</p>
                      </div>
                      <span className="font-semibold">{money(v.revenue)}</span>
                    </div>
                  ))
                )}
              </Card>
            </section>
          </div>

          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-muted-foreground">
              Backend consistency check
            </h2>
            <Card className="p-4 text-sm">
              {check.isLoading ? (
                <p className="text-muted-foreground">Cross-checking with database…</p>
              ) : check.error ? (
                <p className="text-rose-700">
                  Check failed: {(check.error as Error).message}
                </p>
              ) : (
                <>
                  {(() => {
                    const clientTotal = rows.length;
                    const dbTotal = check.data!.total;
                    const paidClient =
                      totalsByStatus.completed.count + totalsByStatus.confirmed.count;
                    const pendingClient = totalsByStatus.pending.count;
                    const paidDb =
                      check.data!.byStatus.completed + check.data!.byStatus.confirmed;
                    const pendingDb = check.data!.byStatus.pending;
                    const ok =
                      clientTotal === dbTotal &&
                      paidClient === paidDb &&
                      pendingClient === pendingDb &&
                      STATUSES.every(
                        (s) => totalsByStatus[s].count === check.data!.byStatus[s],
                      );
                    return (
                      <div className="space-y-2">
                        <div
                          className={cn(
                            "rounded px-3 py-2 font-medium",
                            ok
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200"
                              : "bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200",
                          )}
                        >
                          {ok
                            ? "✓ Wallet totals match the database exactly."
                            : "⚠ Mismatch between displayed totals and database counts."}
                        </div>
                        <div className="grid gap-2 sm:grid-cols-2">
                          <div className="rounded border border-border p-2">
                            <p className="text-xs text-muted-foreground">Total bookings</p>
                            <p className="font-mono">
                              UI: {clientTotal} · DB: {dbTotal}
                            </p>
                          </div>
                          <div className="rounded border border-border p-2">
                            <p className="text-xs text-muted-foreground">
                              Paid (confirmed + completed)
                            </p>
                            <p className="font-mono">
                              UI: {paidClient} · DB: {paidDb}
                            </p>
                          </div>
                          <div className="rounded border border-border p-2">
                            <p className="text-xs text-muted-foreground">Pending</p>
                            <p className="font-mono">
                              UI: {pendingClient} · DB: {pendingDb}
                            </p>
                          </div>
                          <div className="rounded border border-border p-2">
                            <p className="text-xs text-muted-foreground">Cancelled</p>
                            <p className="font-mono">
                              UI: {totalsByStatus.cancelled.count} · DB:{" "}
                              {check.data!.byStatus.cancelled}
                            </p>
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          UI = aggregated from rows shown above. DB = direct{" "}
                          <code>count(*)</code> from Postgres per status.
                        </p>
                      </div>
                    );
                  })()}
                </>
              )}
            </Card>
          </section>


          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-muted-foreground">Recent transactions</h2>
            <div className="space-y-2">
              {rows.slice(0, 50).map((b) => (
                <Card key={b.id} className="flex items-center gap-3 p-3 text-sm">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">
                      {b.vendors?.business_name ?? "Vendor"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(b.event_date).toLocaleDateString()}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-xs font-medium capitalize",
                      STATUS_STYLES[b.status],
                    )}
                  >
                    {b.status}
                  </span>
                  <span className="w-24 text-right font-semibold">
                    {money(Number(b.total_price))}
                  </span>
                </Card>
              ))}
              {rows.length === 0 && (
                <Card className="p-6 text-center text-sm text-muted-foreground">
                  No transactions yet. Bookings with a price will appear here.
                </Card>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
