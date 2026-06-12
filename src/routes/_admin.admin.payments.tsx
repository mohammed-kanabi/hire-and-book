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
  X,
  Building2,
  Package,
  Download,
  FileText,
  ChevronDown,
} from "lucide-react";

import { supabase } from "@/lib/supabase";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { cn } from "@/lib/utils";
import { downloadCSV, downloadPDFReport } from "@/lib/exporters";

const walletSearchSchema = z.object({
  from:      fallback(z.string(), "").default(""),
  to:        fallback(z.string(), "").default(""),
  vendorId:  fallback(z.string(), "").default(""),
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

type Tone = "emerald" | "sky" | "amber" | "primary" | "violet" | "rose";
const TONES: Record<Tone, string> = {
  emerald: "bg-emerald-500/12 text-emerald-600",
  sky:     "bg-sky-500/12 text-sky-600",
  amber:   "bg-amber-500/15 text-amber-600",
  primary: "bg-primary/12 text-primary",
  violet:  "bg-violet-500/12 text-violet-600",
  rose:    "bg-rose-500/12 text-rose-600",
};

const STATUS_STYLES: Record<BookingRow["status"], string> = {
  pending:   "bg-amber-500/12 text-amber-600 border-amber-500/20",
  confirmed: "bg-sky-500/12 text-sky-600 border-sky-500/20",
  completed: "bg-emerald-500/12 text-emerald-600 border-emerald-500/20",
  cancelled: "bg-rose-500/12 text-rose-600 border-rose-500/20",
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
          .select("id, customer_id, event_date, status, total_price, created_at, vendor_id, service_id, vendors(business_name), vendor_services(name)")
          .order("event_date", { ascending: false })
          .range(start, start + pageSize - 1);
        if (from) query = query.gte("event_date", from);
        if (to)   query = query.lte("event_date", to);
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

  const vendorOptions = useMemo(() => {
    const m = new Map<string, string>();
    for (const r of allRows) {
      if (r.vendor_id) m.set(r.vendor_id, r.vendors?.business_name ?? "Unknown vendor");
    }
    return [...m.entries()].map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name));
  }, [allRows]);

  const serviceOptions = useMemo(() => {
    const m = new Map<string, { name: string; vendorId: string | null }>();
    for (const r of allRows) {
      if (r.service_id && !m.has(r.service_id))
        m.set(r.service_id, { name: r.vendor_services?.name ?? "Unnamed package", vendorId: r.vendor_id });
    }
    return [...m.entries()]
      .map(([id, v]) => ({ id, name: v.name, vendorId: v.vendorId }))
      .filter((s) => !vendorId || s.vendorId === vendorId)
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [allRows, vendorId]);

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
    { pending: { count: 0, sum: 0 }, confirmed: { count: 0, sum: 0 }, completed: { count: 0, sum: 0 }, cancelled: { count: 0, sum: 0 } },
  );

  const earned         = totalsByStatus.completed.sum;
  const upcoming       = totalsByStatus.confirmed.sum;
  const pipeline       = earned + upcoming;
  const pendingValue   = totalsByStatus.pending.sum;
  const servedCustomerIds = new Set(rows.filter((r) => PAID(r.status)).map((r) => r.customer_id));
  const paidBookings   = totalsByStatus.completed.count + totalsByStatus.confirmed.count;
  const avgBooking     = paidBookings ? pipeline / paidBookings : 0;

  const tiles: { label: string; hint: string; value: string; tone: Tone; icon: React.ReactNode }[] = [
    { label: "Money collected",  hint: "Completed bookings",   value: money(earned),                        tone: "emerald", icon: <Wallet    className="h-5 w-5" /> },
    { label: "Upcoming revenue", hint: "Confirmed bookings",   value: money(upcoming),                      tone: "sky",     icon: <TrendingUp className="h-5 w-5" /> },
    { label: "Pending value",    hint: "Awaiting confirmation", value: money(pendingValue),                  tone: "amber",   icon: <Clock     className="h-5 w-5" /> },
    { label: "Customers served", hint: "Unique paid buyers",   value: servedCustomerIds.size.toLocaleString(), tone: "primary", icon: <UserCheck className="h-5 w-5" /> },
    { label: "Paid bookings",    hint: "Confirmed + completed", value: paidBookings.toLocaleString(),        tone: "violet",  icon: <Receipt   className="h-5 w-5" /> },
    { label: "Avg ticket size",  hint: "Pipeline ÷ paid",      value: money(avgBooking),                    tone: "rose",    icon: <Calculator className="h-5 w-5" /> },
  ];

  type Agg = { id: string; name: string; revenue: number; bookings: number; customers: Set<string> };
  const groupBy = (key: "vendor_id" | "service_id") => {
    const m = new Map<string, Agg>();
    for (const r of rows) {
      if (!PAID(r.status)) continue;
      const id = r[key];
      if (!id) continue;
      const name = key === "vendor_id" ? (r.vendors?.business_name ?? "Unknown vendor") : (r.vendor_services?.name ?? "Unnamed package");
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
  const selectedVendor  = vendorOptions.find((v) => v.id === vendorId);
  const selectedService = serviceOptions.find((s) => s.id === serviceId);

  const filterStamp = [
    from || to ? `${from || "…"} → ${to || "…"}` : null,
    selectedVendor?.name,
    selectedService?.name,
  ].filter(Boolean).join(" · ") || "All time, all companies";

  const presets = [
    { label: "7d",  days: 7 },
    { label: "30d", days: 30 },
    { label: "90d", days: 90 },
    { label: "YTD", ytd: true },
  ] as const;
  const applyPreset = (p: (typeof presets)[number]) => {
    const today = new Date();
    const toStr = today.toISOString().slice(0, 10);
    let fromStr: string;
    if ("ytd" in p) { fromStr = `${today.getFullYear()}-01-01`; }
    else { const d = new Date(today); d.setDate(d.getDate() - p.days); fromStr = d.toISOString().slice(0, 10); }
    setSearch({ from: fromStr, to: toStr });
  };

  const exportCSV = () => {
    downloadCSV(`wallet-transactions-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Booking ID", "Event date", "Created at", "Status", "Company", "Package", "Customer ID", "Total price"],
      rows.map((r) => [r.id, r.event_date, r.created_at, r.status, r.vendors?.business_name ?? "", r.vendor_services?.name ?? "", r.customer_id, Number(r.total_price) || 0]));
  };

  const exportPDF = async () => {
    await downloadPDFReport(`wallet-report-${new Date().toISOString().slice(0, 10)}.pdf`, "Wallet report", filterStamp, [
      { type: "heading", text: "Summary" },
      { type: "kv", pairs: [["Money collected", money(earned)], ["Upcoming revenue", money(upcoming)], ["Pending value", money(pendingValue)], ["Customers served", String(servedCustomerIds.size)], ["Paid bookings", String(paidBookings)], ["Avg ticket size", money(avgBooking)]] },
      { type: "heading", text: "Breakdown by status" },
      { type: "table", head: ["Status", "Bookings", "Value"], body: STATUSES.map((s) => [s, totalsByStatus[s].count, money(totalsByStatus[s].sum)]) },
      { type: "heading", text: "Money by company" },
      { type: "table", head: ["Company", "Bookings", "Customers", "Revenue"], body: byCompany.map((v) => [v.name, v.bookings, v.customers.size, money(v.revenue)]) },
      { type: "heading", text: "Money by package" },
      { type: "table", head: ["Package", "Bookings", "Customers", "Revenue"], body: byPackage.map((s) => [s.name, s.bookings, s.customers.size, money(s.revenue)]) },
      { type: "heading", text: `Transactions (${rows.length})` },
      { type: "table", head: ["Date", "Company", "Package", "Status", "Amount"], body: rows.slice(0, 200).map((r) => [new Date(r.event_date).toLocaleDateString(), r.vendors?.business_name ?? "—", r.vendor_services?.name ?? "—", r.status, money(Number(r.total_price))]) },
    ]);
  };

  const selectCls = "h-10 w-full appearance-none rounded-xl border border-border/60 bg-background px-3 pr-8 text-sm outline-none focus:border-primary transition";

  return (
    <div className="mx-auto max-w-5xl space-y-6">

      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-brand p-6 text-primary-foreground shadow-lg shadow-primary/20 sm:p-8">
        <div className="pointer-events-none absolute -end-12 -top-14 h-44 w-44 rounded-full bg-white/15 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-12 start-1/3 h-36 w-36 rounded-full bg-fuchsia-300/25 blur-2xl" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-overlay [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:20px_20px]" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest opacity-75">Finance</p>
            <h1 className="mt-1 text-2xl font-bold sm:text-3xl">Wallet</h1>
            <p className="mt-1.5 text-sm opacity-80">
              Filter by date range, company or package to trace where the money comes from.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={exportCSV}
              disabled={rows.length === 0}
              className="inline-flex h-10 items-center gap-2 rounded-2xl bg-white/20 px-4 text-sm font-semibold transition hover:bg-white/30 disabled:opacity-50"
            >
              <Download className="h-4 w-4" /> CSV
            </button>
            <button
              type="button"
              onClick={exportPDF}
              disabled={rows.length === 0}
              className="inline-flex h-10 items-center gap-2 rounded-2xl bg-white/20 px-4 text-sm font-semibold transition hover:bg-white/30 disabled:opacity-50"
            >
              <FileText className="h-4 w-4" /> PDF
            </button>
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/20">
              <Wallet className="h-6 w-6" />
            </span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-3xl border border-border/60 bg-card p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm font-semibold">Filters</p>
          <div className="flex gap-1.5">
            {presets.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => applyPreset(p)}
                className="h-7 rounded-full border border-border/60 px-3 text-xs font-medium transition hover:border-primary/40 hover:bg-primary/8 hover:text-primary"
              >
                {p.label}
              </button>
            ))}
            {hasFilters && (
              <button
                type="button"
                onClick={() => setSearch({ from: "", to: "", vendorId: "", serviceId: "" })}
                className="inline-flex h-7 items-center gap-1 rounded-full border border-border/60 px-3 text-xs font-medium transition hover:border-rose-300 hover:text-rose-600"
              >
                <X className="h-3 w-3" /> Clear
              </button>
            )}
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="flex flex-col gap-1.5 text-xs">
            <span className="font-medium text-muted-foreground">Event date from</span>
            <input type="date" value={from} onChange={(e) => setSearch({ from: e.target.value })}
              className="h-10 rounded-xl border border-border/60 bg-background px-3 text-sm outline-none focus:border-primary" />
          </label>
          <label className="flex flex-col gap-1.5 text-xs">
            <span className="font-medium text-muted-foreground">Event date to</span>
            <input type="date" value={to} onChange={(e) => setSearch({ to: e.target.value })}
              className="h-10 rounded-xl border border-border/60 bg-background px-3 text-sm outline-none focus:border-primary" />
          </label>
          <label className="flex flex-col gap-1.5 text-xs">
            <span className="font-medium text-muted-foreground">Company</span>
            <div className="relative">
              <select value={vendorId} onChange={(e) => setSearch({ vendorId: e.target.value, serviceId: "" })} className={selectCls}>
                <option value="">All companies ({vendorOptions.length})</option>
                {vendorOptions.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
              </select>
              <ChevronDown className="pointer-events-none absolute end-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            </div>
          </label>
          <label className="flex flex-col gap-1.5 text-xs">
            <span className="font-medium text-muted-foreground">Package</span>
            <div className="relative">
              <select value={serviceId} onChange={(e) => setSearch({ serviceId: e.target.value })} className={selectCls}>
                <option value="">All packages ({serviceOptions.length})</option>
                {serviceOptions.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <ChevronDown className="pointer-events-none absolute end-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            </div>
          </label>
        </div>
        {(selectedVendor || selectedService || from || to) && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {from && <span className="rounded-full border border-border/60 bg-muted/40 px-2.5 py-0.5 text-xs">From {from}</span>}
            {to   && <span className="rounded-full border border-border/60 bg-muted/40 px-2.5 py-0.5 text-xs">To {to}</span>}
            {selectedVendor  && <span className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-muted/40 px-2.5 py-0.5 text-xs"><Building2 className="h-3 w-3" /> {selectedVendor.name}</span>}
            {selectedService && <span className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-muted/40 px-2.5 py-0.5 text-xs"><Package className="h-3 w-3" /> {selectedService.name}</span>}
          </div>
        )}
      </div>

      {q.isLoading ? (
        <div className="flex justify-center py-10"><LoadingSpinner /></div>
      ) : q.error ? (
        <div className="rounded-3xl border border-rose-500/30 bg-rose-500/8 p-4 text-sm text-rose-600">
          Couldn't load wallet data. {(q.error as Error).message}
        </div>
      ) : (
        <>
          {/* KPIs */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {tiles.map((t) => (
              <div key={t.label} className="rounded-3xl border border-border/60 bg-card p-5 shadow-sm">
                <div className="flex items-start justify-between">
                  <span className={cn("flex h-11 w-11 items-center justify-center rounded-2xl", TONES[t.tone])}>
                    {t.icon}
                  </span>
                </div>
                <p className="mt-4 text-3xl font-bold leading-none">{t.value}</p>
                <p className="mt-1.5 text-xs font-medium text-muted-foreground">{t.label}</p>
                <p className="text-[11px] text-muted-foreground/70">{t.hint}</p>
              </div>
            ))}
          </div>

          {/* Status breakdown */}
          <div className="space-y-2">
            <p className="px-1 text-xs font-semibold uppercase tracking-widest text-muted-foreground">Breakdown by status</p>
            <div className="overflow-hidden rounded-3xl border border-border/60 bg-card shadow-sm">
              {STATUSES.map((s, i) => (
                <div key={s} className={cn("flex items-center justify-between px-4 py-3 text-sm transition hover:bg-muted/30", i !== 0 && "border-t border-border/50")}>
                  <span className="flex items-center gap-2.5">
                    <span className={cn("rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize", STATUS_STYLES[s])}>{s}</span>
                    <span className="text-muted-foreground">{totalsByStatus[s].count} bookings</span>
                  </span>
                  <span className="font-semibold tabular-nums">{money(totalsByStatus[s].sum)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Drill-down tables */}
          <div className="grid gap-4 lg:grid-cols-2">
            {[
              { title: "Money by company", icon: <Building2 className="h-3.5 w-3.5" />, items: byCompany, isActive: (v: { id: string }) => vendorId === v.id, linkSearch: (v: { id: string }) => (prev: WalletSearch) => ({ ...prev, vendorId: vendorId === v.id ? "" : v.id, serviceId: "" }) },
              { title: "Money by package", icon: <Package className="h-3.5 w-3.5" />,   items: byPackage, isActive: (v: { id: string }) => serviceId === v.id, linkSearch: (v: { id: string }) => (prev: WalletSearch) => ({ ...prev, serviceId: serviceId === v.id ? "" : v.id }) },
            ].map((section) => (
              <div key={section.title} className="space-y-2">
                <p className="flex items-center gap-1.5 px-1 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  {section.icon} {section.title}
                </p>
                <div className="overflow-hidden rounded-3xl border border-border/60 bg-card shadow-sm">
                  {section.items.length === 0 ? (
                    <p className="p-5 text-sm text-muted-foreground">No paid bookings in this range.</p>
                  ) : (
                    section.items.map((v, i) => (
                      <Link
                        key={v.id}
                        from={Route.fullPath}
                        search={section.linkSearch(v)}
                        className={cn("flex items-center justify-between px-4 py-3 text-sm transition hover:bg-muted/30", i !== 0 && "border-t border-border/50", section.isActive(v) && "bg-primary/5")}
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium">{v.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {v.bookings} bookings · {v.customers.size} customer{v.customers.size === 1 ? "" : "s"}
                          </p>
                        </div>
                        <span className="ml-2 font-semibold tabular-nums">{money(v.revenue)}</span>
                      </Link>
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Transactions */}
          <div className="space-y-2">
            <p className="px-1 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Transactions{rows.length > 50 ? ` (showing latest 50 of ${rows.length})` : ` (${rows.length})`}
            </p>
            {rows.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-border/60 bg-muted/20 py-12 text-center text-sm text-muted-foreground">
                {hasFilters ? "No bookings match these filters." : "No transactions yet."}
              </div>
            ) : (
              <div className="overflow-hidden rounded-3xl border border-border/60 bg-card shadow-sm">
                {rows.slice(0, 50).map((b, i) => (
                  <div key={b.id} className={cn("flex flex-wrap items-center gap-3 px-4 py-3 text-sm transition hover:bg-muted/30", i !== 0 && "border-t border-border/50")}>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{b.vendors?.business_name ?? "Vendor"}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {b.vendor_services?.name ?? "—"} · {new Date(b.event_date).toLocaleDateString()}
                      </p>
                    </div>
                    <span className={cn("rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize", STATUS_STYLES[b.status])}>
                      {b.status}
                    </span>
                    <span className="w-24 text-right font-semibold tabular-nums">{money(Number(b.total_price))}</span>
                  </div>
                ))}
              </div>
            )}
            {rows.length > 0 && (
              <p className="text-xs text-muted-foreground">
                <CheckCircle2 className="mr-1 inline h-3 w-3 text-emerald-600" />
                Aggregates above are computed from all {rows.length} filtered booking{rows.length === 1 ? "" : "s"}.
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
