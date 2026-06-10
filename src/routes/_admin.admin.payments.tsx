import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { zodValidator, fallback } from "@tanstack/zod-adapter";
import { z } from "zod";
import {
  Wallet,
  TrendingUp,
  Clock,
  CheckCircle2,
  UserCheck,
  Receipt,
  Calculator,
  Filter,
  X,
  Building2,
  Package,
  Download,
  FileText,
} from "lucide-react";

import { supabase } from "@/lib/supabase";
import { Card } from "@/components/common/Card";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { cn } from "@/lib/utils";
import { downloadCSV, downloadPDFReport } from "@/lib/exporters";
const walletSearchSchema = z.object({
  from: fallback(z.string(), "").default(""),
  to: fallback(z.string(), "").default(""),
  vendorId: fallback(z.string(), "").default(""),
  serviceId: fallback(z.string(), "").default(""),
});
type WalletSearch = z.infer<typeof walletSearchSchema>;

export const Route = createFileRoute("/_admin/admin/payments")({
  head: () => ({ meta: [{ title: "Wallet — Admin" }] }),
  validateSearch: zodValidator(walletSearchSchema),
  component: AdminWalletPage,
});

type BookingRow = {
  id: string;
  customer_id: string;
  event_date: string;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  total_price: number;
  created_at: string;
  vendor_id: string | null;
  service_id: string | null;
  vendors: { business_name: string | null } | null;
  vendor_services: { name: string | null } | null;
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

const PAID = (s: BookingRow["status"]) => s === "completed" || s === "confirmed";

function AdminWalletPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { from, to, vendorId, serviceId } = search;

  const q = useQuery({
    queryKey: ["admin", "wallet", { from, to }],
    queryFn: async () => {
      const pageSize = 1000;
      let start = 0;
      const all: BookingRow[] = [];
      // eslint-disable-next-line no-constant-condition
      while (true) {
        let query = supabase
          .from("bookings")
          .select(
            "id, customer_id, event_date, status, total_price, created_at, vendor_id, service_id, vendors(business_name), vendor_services(name)",
          )
          .order("event_date", { ascending: false })
          .range(start, start + pageSize - 1);
        if (from) query = query.gte("event_date", from);
        if (to) query = query.lte("event_date", to);
        const { data, error } = await query;
        if (error) throw error;
        const batch = (data ?? []) as unknown as BookingRow[];
        all.push(...batch);
        if (batch.length < pageSize) break;
        start += pageSize;
      }
      return all;
    },
  });

  const allRows = q.data ?? [];

  // Build vendor + service option lists from the dataset (within date range)
  const vendorOptions = useMemo(() => {
    const m = new Map<string, string>();
    for (const r of allRows) {
      if (r.vendor_id) m.set(r.vendor_id, r.vendors?.business_name ?? "Unknown vendor");
    }
    return [...m.entries()]
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [allRows]);

  const serviceOptions = useMemo(() => {
    const m = new Map<string, { name: string; vendorId: string | null }>();
    for (const r of allRows) {
      if (r.service_id && !m.has(r.service_id))
        m.set(r.service_id, {
          name: r.vendor_services?.name ?? "Unnamed package",
          vendorId: r.vendor_id,
        });
    }
    return [...m.entries()]
      .map(([id, v]) => ({ id, name: v.name, vendorId: v.vendorId }))
      .filter((s) => !vendorId || s.vendorId === vendorId)
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [allRows, vendorId]);

  // Apply drill-down filters
  const rows = useMemo(() => {
    return allRows.filter((r) => {
      if (vendorId && r.vendor_id !== vendorId) return false;
      if (serviceId && r.service_id !== serviceId) return false;
      return true;
    });
  }, [allRows, vendorId, serviceId]);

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
    rows.filter((r) => PAID(r.status)).map((r) => r.customer_id),
  );
  const paidBookings = totalsByStatus.completed.count + totalsByStatus.confirmed.count;
  const avgBooking = paidBookings ? pipeline / paidBookings : 0;

  const tiles = [
    { label: "Money collected", hint: "Completed bookings", value: money(earned), icon: <Wallet className="h-5 w-5 text-emerald-600" /> },
    { label: "Upcoming revenue", hint: "Confirmed bookings", value: money(upcoming), icon: <TrendingUp className="h-5 w-5 text-sky-600" /> },
    { label: "Pending value", hint: "Awaiting confirmation", value: money(pendingValue), icon: <Clock className="h-5 w-5 text-amber-600" /> },
    { label: "Customers served", hint: "Unique paid buyers", value: servedCustomerIds.size.toLocaleString(), icon: <UserCheck className="h-5 w-5 text-primary" /> },
    { label: "Paid bookings", hint: "Confirmed + completed", value: paidBookings.toLocaleString(), icon: <Receipt className="h-5 w-5 text-primary" /> },
    { label: "Avg ticket size", hint: "Pipeline ÷ paid", value: money(avgBooking), icon: <Calculator className="h-5 w-5 text-primary" /> },
  ];

  // Drill-down aggregations
  type Agg = { id: string; name: string; revenue: number; bookings: number; customers: Set<string> };
  const groupBy = (key: "vendor_id" | "service_id") => {
    const m = new Map<string, Agg>();
    for (const r of rows) {
      if (!PAID(r.status)) continue;
      const id = r[key];
      if (!id) continue;
      const name =
        key === "vendor_id"
          ? (r.vendors?.business_name ?? "Unknown vendor")
          : (r.vendor_services?.name ?? "Unnamed package");
      const cur = m.get(id) ?? { id, name, revenue: 0, bookings: 0, customers: new Set<string>() };
      cur.revenue += Number(r.total_price) || 0;
      cur.bookings += 1;
      cur.customers.add(r.customer_id);
      m.set(id, cur);
    }
    return [...m.values()].sort((a, b) => b.revenue - a.revenue);
  };
  const byCompany = useMemo(() => groupBy("vendor_id"), [rows]);
  const byPackage = useMemo(() => groupBy("service_id"), [rows]);

  const setSearch = (patch: Partial<WalletSearch>) =>
    navigate({ search: (prev: WalletSearch) => ({ ...prev, ...patch }) });

  const hasFilters = !!(from || to || vendorId || serviceId);

  const presets = [
    { label: "7d", days: 7 },
    { label: "30d", days: 30 },
    { label: "90d", days: 90 },
    { label: "YTD", ytd: true },
  ] as const;
  const applyPreset = (p: (typeof presets)[number]) => {
    const today = new Date();
    const toStr = today.toISOString().slice(0, 10);
    let fromStr: string;
    if ("ytd" in p) {
      fromStr = `${today.getFullYear()}-01-01`;
    } else {
      const d = new Date(today);
      d.setDate(d.getDate() - p.days);
      fromStr = d.toISOString().slice(0, 10);
    }
    setSearch({ from: fromStr, to: toStr });
  };

  const selectedVendor = vendorOptions.find((v) => v.id === vendorId);
  const selectedService = serviceOptions.find((s) => s.id === serviceId);

  const filterStamp = [
    from || to ? `${from || "…"} → ${to || "…"}` : null,
    selectedVendor?.name,
    selectedService?.name,
  ]
    .filter(Boolean)
    .join(" · ") || "All time, all companies";

  const exportCSV = () => {
    downloadCSV(
      `wallet-transactions-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        "Booking ID",
        "Event date",
        "Created at",
        "Status",
        "Company",
        "Package",
        "Customer ID",
        "Total price",
      ],
      rows.map((r) => [
        r.id,
        r.event_date,
        r.created_at,
        r.status,
        r.vendors?.business_name ?? "",
        r.vendor_services?.name ?? "",
        r.customer_id,
        Number(r.total_price) || 0,
      ]),
    );
  };

  const exportPDF = async () => {
    await downloadPDFReport(
      `wallet-report-${new Date().toISOString().slice(0, 10)}.pdf`,
      "Wallet report",
      filterStamp,
      [
        { type: "heading", text: "Summary" },
        {
          type: "kv",
          pairs: [
            ["Money collected", money(earned)],
            ["Upcoming revenue", money(upcoming)],
            ["Pending value", money(pendingValue)],
            ["Customers served", String(servedCustomerIds.size)],
            ["Paid bookings", String(paidBookings)],
            ["Avg ticket size", money(avgBooking)],
          ],
        },
        { type: "heading", text: "Breakdown by status" },
        {
          type: "table",
          head: ["Status", "Bookings", "Value"],
          body: STATUSES.map((s) => [s, totalsByStatus[s].count, money(totalsByStatus[s].sum)]),
        },
        { type: "heading", text: "Money by company" },
        {
          type: "table",
          head: ["Company", "Bookings", "Customers", "Revenue"],
          body: byCompany.map((v) => [v.name, v.bookings, v.customers.size, money(v.revenue)]),
        },
        { type: "heading", text: "Money by package" },
        {
          type: "table",
          head: ["Package", "Bookings", "Customers", "Revenue"],
          body: byPackage.map((s) => [s.name, s.bookings, s.customers.size, money(s.revenue)]),
        },
        { type: "heading", text: `Transactions (${rows.length})` },
        {
          type: "table",
          head: ["Date", "Company", "Package", "Status", "Amount"],
          body: rows.slice(0, 200).map((r) => [
            new Date(r.event_date).toLocaleDateString(),
            r.vendors?.business_name ?? "—",
            r.vendor_services?.name ?? "—",
            r.status,
            money(Number(r.total_price)),
          ]),
        },
      ],
    );
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Finance</p>
          <h1 className="text-3xl font-bold">Wallet</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Filter by date range, company or package to see exactly how many users took a service and where the money came from.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={exportCSV}
            disabled={rows.length === 0}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-border px-3 text-sm font-medium hover:bg-accent disabled:opacity-50"
          >
            <Download className="h-4 w-4" /> Export CSV
          </button>
          <button
            type="button"
            onClick={exportPDF}
            disabled={rows.length === 0}
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
          >
            <FileText className="h-4 w-4" /> Export PDF
          </button>
        </div>
      </header>

      {/* Filters */}
      <Card className="space-y-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-semibold">Filters</span>
          <div className="ml-auto flex flex-wrap gap-1">
            {presets.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => applyPreset(p)}
                className="h-7 rounded-md border border-border px-2 text-xs font-medium hover:bg-accent"
              >
                {p.label}
              </button>
            ))}
            {hasFilters && (
              <button
                type="button"
                onClick={() => setSearch({ from: "", to: "", vendorId: "", serviceId: "" })}
                className="inline-flex h-7 items-center gap-1 rounded-md border border-border px-2 text-xs font-medium hover:bg-accent"
              >
                <X className="h-3 w-3" /> Clear
              </button>
            )}
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="flex flex-col gap-1 text-xs">
            <span className="font-medium text-muted-foreground">Event date from</span>
            <input
              type="date"
              value={from}
              onChange={(e) => setSearch({ from: e.target.value })}
              className="h-9 rounded-md border border-border bg-background px-2 text-sm"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs">
            <span className="font-medium text-muted-foreground">Event date to</span>
            <input
              type="date"
              value={to}
              onChange={(e) => setSearch({ to: e.target.value })}
              className="h-9 rounded-md border border-border bg-background px-2 text-sm"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs">
            <span className="font-medium text-muted-foreground">Company</span>
            <select
              value={vendorId}
              onChange={(e) => setSearch({ vendorId: e.target.value, serviceId: "" })}
              className="h-9 rounded-md border border-border bg-background px-2 text-sm"
            >
              <option value="">All companies ({vendorOptions.length})</option>
              {vendorOptions.map((v) => (
                <option key={v.id} value={v.id}>{v.name}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs">
            <span className="font-medium text-muted-foreground">Package</span>
            <select
              value={serviceId}
              onChange={(e) => setSearch({ serviceId: e.target.value })}
              className="h-9 rounded-md border border-border bg-background px-2 text-sm"
            >
              <option value="">All packages ({serviceOptions.length})</option>
              {serviceOptions.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </label>
        </div>
        {(selectedVendor || selectedService || from || to) && (
          <div className="flex flex-wrap gap-1.5 text-xs">
            {from && (
              <span className="rounded-full bg-accent px-2 py-0.5">From {from}</span>
            )}
            {to && (
              <span className="rounded-full bg-accent px-2 py-0.5">To {to}</span>
            )}
            {selectedVendor && (
              <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5">
                <Building2 className="h-3 w-3" /> {selectedVendor.name}
              </span>
            )}
            {selectedService && (
              <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5">
                <Package className="h-3 w-3" /> {selectedService.name}
              </span>
            )}
          </div>
        )}
      </Card>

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
          {/* KPIs */}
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

          {/* Status breakdown */}
          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-muted-foreground">Breakdown by status</h2>
            <Card className="divide-y divide-border">
              {STATUSES.map((s) => (
                <div key={s} className="flex items-center justify-between p-3 text-sm">
                  <span className="flex items-center gap-2 capitalize">
                    <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium capitalize", STATUS_STYLES[s])}>
                      {s}
                    </span>
                    <span className="text-muted-foreground">{totalsByStatus[s].count} bookings</span>
                  </span>
                  <span className="font-semibold">{money(totalsByStatus[s].sum)}</span>
                </div>
              ))}
            </Card>
          </section>

          {/* Drill-down by company and package */}
          <div className="grid gap-4 lg:gap-6 lg:grid-cols-2">
            <section className="space-y-3">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                <Building2 className="h-4 w-4" /> Money by company
              </h2>
              <Card className="divide-y divide-border">
                {byCompany.length === 0 ? (
                  <p className="p-4 text-sm text-muted-foreground">No paid bookings in this range.</p>
                ) : (
                  byCompany.map((v) => {
                    const isActive = vendorId === v.id;
                    return (
                      <Link
                        key={v.id}
                        from={Route.fullPath}
                        search={(prev: WalletSearch) => ({ ...prev, vendorId: isActive ? "" : v.id, serviceId: "" })}
                        className={cn(
                          "flex items-center justify-between p-3 text-sm transition hover:bg-accent",
                          isActive && "bg-primary/5",
                        )}
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium">{v.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {v.bookings} bookings · {v.customers.size} customer{v.customers.size === 1 ? "" : "s"}
                          </p>
                        </div>
                        <span className="font-semibold">{money(v.revenue)}</span>
                      </Link>
                    );
                  })
                )}
              </Card>
            </section>

            <section className="space-y-3">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                <Package className="h-4 w-4" /> Money by package
              </h2>
              <Card className="divide-y divide-border">
                {byPackage.length === 0 ? (
                  <p className="p-4 text-sm text-muted-foreground">No paid bookings in this range.</p>
                ) : (
                  byPackage.map((s) => {
                    const isActive = serviceId === s.id;
                    return (
                      <Link
                        key={s.id}
                        from={Route.fullPath}
                        search={(prev: WalletSearch) => ({ ...prev, serviceId: isActive ? "" : s.id })}
                        className={cn(
                          "flex items-center justify-between p-3 text-sm transition hover:bg-accent",
                          isActive && "bg-primary/5",
                        )}
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium">{s.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {s.bookings} bookings · {s.customers.size} customer{s.customers.size === 1 ? "" : "s"}
                          </p>
                        </div>
                        <span className="font-semibold">{money(s.revenue)}</span>
                      </Link>
                    );
                  })
                )}
              </Card>
            </section>
          </div>

          {/* Transactions */}
          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-muted-foreground">
              Transactions{" "}
              <span className="font-normal text-muted-foreground">
                ({rows.length}{rows.length > 50 ? " — showing latest 50" : ""})
              </span>
            </h2>
            <div className="space-y-2">
              {rows.slice(0, 50).map((b) => (
                <Card key={b.id} className="flex flex-wrap items-center gap-3 p-3 text-sm">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{b.vendors?.business_name ?? "Vendor"}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {b.vendor_services?.name ?? "—"} · {new Date(b.event_date).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium capitalize", STATUS_STYLES[b.status])}>
                    {b.status}
                  </span>
                  <span className="w-24 text-right font-semibold">{money(Number(b.total_price))}</span>
                </Card>
              ))}
              {rows.length === 0 && (
                <Card className="p-6 text-center text-sm text-muted-foreground">
                  {hasFilters
                    ? "No bookings match these filters."
                    : "No transactions yet. Bookings with a price will appear here."}
                </Card>
              )}
            </div>
            {rows.length > 0 && (
              <p className="text-xs text-muted-foreground">
                <CheckCircle2 className="mr-1 inline h-3 w-3 text-emerald-600" />
                Aggregates above are computed from these {rows.length} filtered booking{rows.length === 1 ? "" : "s"}.
              </p>
            )}
          </section>
        </>
      )}
    </div>
  );
}
