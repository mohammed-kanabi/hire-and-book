import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Activity, Gauge, Users, Store, Briefcase, Zap, Download, FileText, BarChart3 } from "lucide-react";

import { supabase } from "@/lib/supabase";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { cn } from "@/lib/utils";
import { downloadCSV, downloadPDFReport } from "@/lib/exporters";

export const Route = createFileRoute("/_admin/admin/analytics")({
  head: () => ({ meta: [{ title: "Analytics — Admin" }] }),
  component: AdminAnalyticsPage,
});

/* ---------------- Live presence (Realtime) ---------------- */

function useLivePresence() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let channel: ReturnType<typeof supabase.channel> | null = null;

    (async () => {
      const { data } = await supabase.auth.getUser();
      if (cancelled) return;
      const me = data.user?.id ?? `anon-${Math.random().toString(36).slice(2, 9)}`;
      for (const ch of supabase.getChannels()) {
        if (ch.topic === "realtime:presence:admin-analytics") {
          await supabase.removeChannel(ch);
        }
      }
      channel = supabase.channel("presence:admin-analytics", {
        config: { presence: { key: me } },
      });
      channel.on("presence", { event: "sync" }, () => {
        const state = channel!.presenceState();
        setCount(Object.keys(state).length);
      });
      channel.subscribe(async (status) => {
        if (status === "SUBSCRIBED" && channel) {
          await channel.track({ at: new Date().toISOString() });
        }
      });
    })();

    return () => {
      cancelled = true;
      if (channel) void supabase.removeChannel(channel);
    };
  }, []);

  return count;
}

/* ---------------- Core Web Vitals (client-side) ---------------- */

type Vital = { name: string; value: number | null; rating?: "good" | "ni" | "poor" };

function rate(name: string, v: number): Vital["rating"] {
  if (name === "LCP")                return v <= 2500 ? "good" : v <= 4000 ? "ni" : "poor";
  if (name === "FID" || name === "INP") return v <= 200  ? "good" : v <= 500  ? "ni" : "poor";
  if (name === "CLS")                return v <= 0.1  ? "good" : v <= 0.25 ? "ni" : "poor";
  if (name === "FCP")                return v <= 1800 ? "good" : v <= 3000 ? "ni" : "poor";
  if (name === "TTFB")               return v <= 800  ? "good" : v <= 1800 ? "ni" : "poor";
  return undefined;
}

function useWebVitals() {
  const [vitals, setVitals] = useState<Record<string, Vital>>({
    LCP:  { name: "LCP",  value: null },
    FCP:  { name: "FCP",  value: null },
    CLS:  { name: "CLS",  value: null },
    INP:  { name: "INP",  value: null },
    TTFB: { name: "TTFB", value: null },
  });

  useEffect(() => {
    const update = (name: string, value: number) =>
      setVitals((p) => ({ ...p, [name]: { name, value, rating: rate(name, value) } }));

    try {
      const [nav] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
      if (nav?.responseStart) update("TTFB", nav.responseStart);
      const fcp = performance.getEntriesByName("first-contentful-paint")[0];
      if (fcp) update("FCP", fcp.startTime);
    } catch { /* ignore */ }

    let lcpObs: PerformanceObserver | undefined;
    try {
      lcpObs = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const last = entries[entries.length - 1] as PerformanceEntry & { renderTime?: number; loadTime?: number };
        const t = last.renderTime || last.loadTime || last.startTime;
        if (t) update("LCP", t);
      });
      lcpObs.observe({ type: "largest-contentful-paint", buffered: true } as never);
    } catch { /* ignore */ }

    let cls = 0;
    let clsObs: PerformanceObserver | undefined;
    try {
      clsObs = new PerformanceObserver((list) => {
        for (const e of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
          if (!e.hadRecentInput) cls += e.value;
        }
        update("CLS", cls);
      });
      clsObs.observe({ type: "layout-shift", buffered: true } as never);
    } catch { /* ignore */ }

    let inp = 0;
    let evtObs: PerformanceObserver | undefined;
    try {
      evtObs = new PerformanceObserver((list) => {
        for (const e of list.getEntries() as (PerformanceEntry & { duration: number })[]) {
          if (e.duration > inp) { inp = e.duration; update("INP", inp); }
        }
      });
      evtObs.observe({ type: "event", buffered: true, durationThreshold: 40 } as never);
    } catch { /* ignore */ }

    return () => { lcpObs?.disconnect(); clsObs?.disconnect(); evtObs?.disconnect(); };
  }, []);

  return vitals;
}

/* ---------------- Top vendors / services ---------------- */

type Booking = {
  vendor_id: string | null;
  service_id: string | null;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  total_price: number | null;
};

function useTopLists() {
  return useQuery({
    queryKey: ["admin", "analytics", "top"],
    queryFn: async () => {
      const [bookingsRes, vendorsRes, servicesRes] = await Promise.all([
        supabase.from("bookings").select("vendor_id, service_id, status, total_price" as never),
        supabase.from("vendors").select("id, business_name, rating, total_reviews"),
        supabase.from("vendor_services").select("id, name, vendor_id, price"),
      ]);
      if (bookingsRes.error) throw bookingsRes.error;
      if (vendorsRes.error) throw vendorsRes.error;
      if (servicesRes.error) throw servicesRes.error;

      const bookings = (bookingsRes.data ?? []) as unknown as Booking[];
      const vendors  = (vendorsRes.data  ?? []) as { id: string; business_name: string | null; rating: number | null; total_reviews: number | null }[];
      const services = (servicesRes.data ?? []) as { id: string; name: string | null; vendor_id: string | null; price: number | null }[];

      const paid = (b: Booking) => b.status === "completed" || b.status === "confirmed";
      const vMap = new Map(vendors.map((v) => [v.id, v]));
      const sMap = new Map(services.map((s) => [s.id, s]));

      const vendorAgg = new Map<string, { bookings: number; revenue: number }>();
      const serviceAgg = new Map<string, { bookings: number; revenue: number }>();
      for (const b of bookings) {
        if (!paid(b)) continue;
        const amount = Number(b.total_price) || 0;
        if (b.vendor_id) {
          const cur = vendorAgg.get(b.vendor_id) ?? { bookings: 0, revenue: 0 };
          cur.bookings += 1; cur.revenue += amount;
          vendorAgg.set(b.vendor_id, cur);
        }
        if (b.service_id) {
          const cur = serviceAgg.get(b.service_id) ?? { bookings: 0, revenue: 0 };
          cur.bookings += 1; cur.revenue += amount;
          serviceAgg.set(b.service_id, cur);
        }
      }

      const topVendors = [...vendorAgg.entries()]
        .map(([id, v]) => ({ id, name: vMap.get(id)?.business_name ?? "Unknown", rating: vMap.get(id)?.rating ?? null, ...v }))
        .sort((a, b) => b.revenue - a.revenue).slice(0, 5);

      const topServices = [...serviceAgg.entries()]
        .map(([id, v]) => ({ id, name: sMap.get(id)?.name ?? "Unknown", vendor: vMap.get(sMap.get(id)?.vendor_id ?? "")?.business_name ?? "—", ...v }))
        .sort((a, b) => b.revenue - a.revenue).slice(0, 5);

      const topRated = [...vendors]
        .filter((v) => (v.total_reviews ?? 0) > 0)
        .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
        .slice(0, 5);

      return { topVendors, topServices, topRated, vendorCount: vendors.length, serviceCount: services.length };
    },
  });
}

/* ---------------- Page ---------------- */

const RATING_PILL: Record<NonNullable<Vital["rating"]>, string> = {
  good: "bg-emerald-500/12 text-emerald-600 border-emerald-500/20",
  ni:   "bg-amber-500/12 text-amber-600 border-amber-500/20",
  poor: "bg-rose-500/12 text-rose-600 border-rose-500/20",
};

function fmtMs(v: number | null) {
  if (v == null) return "—";
  if (v < 1) return v.toFixed(3);
  if (v < 1000) return `${Math.round(v)} ms`;
  return `${(v / 1000).toFixed(2)} s`;
}

function money(n: number) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function AdminAnalyticsPage() {
  const live   = useLivePresence();
  const vitals = useWebVitals();
  const top    = useTopLists();

  const vitalRows: [string, string, string][] = (["LCP", "FCP", "INP", "CLS", "TTFB"] as const).map((k) => {
    const v = vitals[k];
    const display = k === "CLS" ? (v.value == null ? "—" : v.value.toFixed(3)) : fmtMs(v.value);
    return [k, display, v.rating ?? "—"];
  });

  const exportCSV = () => {
    downloadCSV(
      `analytics-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Section", "Name", "Bookings", "Revenue / Value", "Extra"],
      [
        ["Live", "Users right now", "", String(live), ""],
        ["Counts", "Vendors",  "", String(top.data?.vendorCount  ?? 0), ""],
        ["Counts", "Services", "", String(top.data?.serviceCount ?? 0), ""],
        ...vitalRows.map(([k, val, rating]) => ["Web Vitals", k, "", val, rating] as (string | number)[]),
        ...(top.data?.topVendors  ?? []).map((v) => ["Top vendor",  v.name, v.bookings, money(v.revenue), v.rating ?? ""] as (string | number)[]),
        ...(top.data?.topServices ?? []).map((s) => ["Top service", s.name, s.bookings, money(s.revenue), s.vendor] as (string | number)[]),
        ...(top.data?.topRated    ?? []).map((v) => ["Top rated",   v.business_name ?? "", v.total_reviews ?? 0, (v.rating ?? 0).toFixed(2), ""] as (string | number)[]),
      ],
    );
  };

  const exportPDF = async () => {
    await downloadPDFReport(
      `analytics-report-${new Date().toISOString().slice(0, 10)}.pdf`,
      "Analytics report",
      "Live presence, page speed and top vendors / services",
      [
        { type: "heading", text: "Overview" },
        { type: "kv", pairs: [["Live users right now", String(live)], ["Vendors", String(top.data?.vendorCount ?? 0)], ["Services", String(top.data?.serviceCount ?? 0)], ["Page LCP", fmtMs(vitals.LCP.value)]] },
        { type: "heading", text: "Core Web Vitals (this session)" },
        { type: "table", head: ["Metric", "Value", "Rating"], body: vitalRows },
        { type: "heading", text: "Top vendors by revenue" },
        { type: "table", head: ["Vendor", "Bookings", "Revenue"], body: (top.data?.topVendors ?? []).map((v) => [v.name, v.bookings, money(v.revenue)]) },
        { type: "heading", text: "Top services by revenue" },
        { type: "table", head: ["Service", "Vendor", "Bookings", "Revenue"], body: (top.data?.topServices ?? []).map((s) => [s.name, s.vendor, s.bookings, money(s.revenue)]) },
        { type: "heading", text: "Top rated vendors" },
        { type: "table", head: ["Vendor", "Reviews", "Rating"], body: (top.data?.topRated ?? []).map((v) => [v.business_name ?? "—", v.total_reviews ?? 0, (v.rating ?? 0).toFixed(2)]) },
      ],
    );
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">

      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-brand p-6 text-primary-foreground shadow-lg shadow-primary/20 sm:p-8">
        <div className="pointer-events-none absolute -end-12 -top-14 h-44 w-44 rounded-full bg-white/15 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-12 start-1/3 h-36 w-36 rounded-full bg-fuchsia-300/25 blur-2xl" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-overlay [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:20px_20px]" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest opacity-75">Insights</p>
            <h1 className="mt-1 text-2xl font-bold sm:text-3xl">Analytics</h1>
            <p className="mt-1.5 text-sm opacity-80">
              Live presence, page speed and the vendors driving the most business.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={exportCSV}
              className="inline-flex h-10 items-center gap-2 rounded-2xl bg-white/20 px-4 text-sm font-semibold transition hover:bg-white/30"
            >
              <Download className="h-4 w-4" /> CSV
            </button>
            <button
              type="button"
              onClick={exportPDF}
              className="inline-flex h-10 items-center gap-2 rounded-2xl bg-white/20 px-4 text-sm font-semibold transition hover:bg-white/30"
            >
              <FileText className="h-4 w-4" /> PDF
            </button>
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/20">
              <BarChart3 className="h-6 w-6" />
            </span>
          </div>
        </div>
      </div>

      {/* Overview stat cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Live users right now", value: live,                          sub: "Realtime presence",    icon: <Users className="h-5 w-5" />, tone: "emerald" },
          { label: "Vendors",              value: top.data?.vendorCount  ?? "—", sub: "Registered companies", icon: <Store className="h-5 w-5" />, tone: "primary" },
          { label: "Services",             value: top.data?.serviceCount ?? "—", sub: "Listed packages",      icon: <Briefcase className="h-5 w-5" />, tone: "violet" },
          { label: "Page LCP",             value: fmtMs(vitals.LCP.value),        sub: "Largest Contentful Paint", icon: <Zap className="h-5 w-5" />, tone: "amber" },
        ].map((s) => (
          <div key={s.label} className="rounded-3xl border border-border/60 bg-card p-5 shadow-sm">
            <div className="flex items-start justify-between">
              <span className={cn("flex h-11 w-11 items-center justify-center rounded-2xl", {
                "bg-emerald-500/12 text-emerald-600": s.tone === "emerald",
                "bg-primary/12 text-primary":          s.tone === "primary",
                "bg-violet-500/12 text-violet-600":    s.tone === "violet",
                "bg-amber-500/15 text-amber-600":      s.tone === "amber",
              })}>
                {s.icon}
              </span>
              {s.tone === "emerald" && (
                <span className="relative flex h-2.5 w-2.5 mt-1">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
                </span>
              )}
            </div>
            <p className="mt-4 text-3xl font-bold leading-none">{s.value}</p>
            <p className="mt-1.5 text-xs font-medium text-muted-foreground">{s.label}</p>
            <p className="text-[11px] text-muted-foreground/70">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Web Vitals */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 px-1">
          <Gauge className="h-4 w-4 text-muted-foreground" />
          <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Core Web Vitals (this session)</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {(["LCP", "FCP", "INP", "CLS", "TTFB"] as const).map((k) => {
            const v = vitals[k];
            return (
              <div key={k} className="rounded-3xl border border-border/60 bg-card p-5 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{k}</p>
                <p className="mt-2 text-2xl font-bold">
                  {k === "CLS" ? (v.value == null ? "—" : v.value.toFixed(3)) : fmtMs(v.value)}
                </p>
                {v.rating ? (
                  <span className={cn("mt-2 inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize", RATING_PILL[v.rating])}>
                    {v.rating === "ni" ? "needs improvement" : v.rating}
                  </span>
                ) : (
                  <span className="mt-2 inline-block text-[10px] text-muted-foreground">measuring…</span>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Top performers */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 px-1">
          <Activity className="h-4 w-4 text-muted-foreground" />
          <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Top performers</h2>
        </div>
        {top.isLoading ? (
          <div className="flex justify-center py-8"><LoadingSpinner /></div>
        ) : top.error ? (
          <div className="rounded-3xl border border-rose-500/30 bg-rose-500/8 p-4 text-sm text-rose-600">
            Couldn't load: {(top.error as Error).message}
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-3">
            {[
              { title: "Top vendors by revenue", rows: top.data!.topVendors.map((v) => ({ key: v.id, primary: v.name, secondary: `${v.bookings} bookings`, value: money(v.revenue) })) },
              { title: "Top services by revenue", rows: top.data!.topServices.map((s) => ({ key: s.id, primary: s.name, secondary: s.vendor, value: money(s.revenue) })) },
              { title: "Top rated vendors", rows: top.data!.topRated.map((v) => ({ key: v.id, primary: v.business_name ?? "Vendor", secondary: `${v.total_reviews ?? 0} reviews`, value: `★ ${(v.rating ?? 0).toFixed(1)}` })) },
            ].map((section) => (
              <div key={section.title} className="space-y-2">
                <p className="px-1 text-xs font-semibold uppercase tracking-widest text-muted-foreground">{section.title}</p>
                <div className="overflow-hidden rounded-3xl border border-border/60 bg-card shadow-sm">
                  {section.rows.length === 0 ? (
                    <p className="p-5 text-sm text-muted-foreground">No data yet.</p>
                  ) : (
                    section.rows.map((row, i) => (
                      <div key={row.key} className={cn("flex items-center justify-between px-4 py-3 text-sm transition hover:bg-muted/30", i !== 0 && "border-t border-border/50")}>
                        <div className="min-w-0">
                          <p className="truncate font-medium">{row.primary}</p>
                          <p className="text-xs text-muted-foreground">{row.secondary}</p>
                        </div>
                        <span className="ml-2 font-semibold tabular-nums">{row.value}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
