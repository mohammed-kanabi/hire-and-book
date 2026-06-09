import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Activity, Gauge, Users, Store, Briefcase, Zap, Download, FileText } from "lucide-react";

import { supabase } from "@/lib/supabase";
import { Card } from "@/components/common/Card";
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
      // Remove any stale channel from a previous mount (StrictMode double-invoke)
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
    };
  }, []);

  return count;
}

/* ---------------- Core Web Vitals (client-side) ---------------- */

type Vital = { name: string; value: number | null; rating?: "good" | "ni" | "poor" };

function rate(name: string, v: number): Vital["rating"] {
  if (name === "LCP") return v <= 2500 ? "good" : v <= 4000 ? "ni" : "poor";
  if (name === "FID" || name === "INP")
    return v <= 200 ? "good" : v <= 500 ? "ni" : "poor";
  if (name === "CLS") return v <= 0.1 ? "good" : v <= 0.25 ? "ni" : "poor";
  if (name === "FCP") return v <= 1800 ? "good" : v <= 3000 ? "ni" : "poor";
  if (name === "TTFB") return v <= 800 ? "good" : v <= 1800 ? "ni" : "poor";
  return undefined;
}

function useWebVitals() {
  const [vitals, setVitals] = useState<Record<string, Vital>>({
    LCP: { name: "LCP", value: null },
    FCP: { name: "FCP", value: null },
    CLS: { name: "CLS", value: null },
    INP: { name: "INP", value: null },
    TTFB: { name: "TTFB", value: null },
  });

  useEffect(() => {
    const update = (name: string, value: number) =>
      setVitals((p) => ({ ...p, [name]: { name, value, rating: rate(name, value) } }));

    // TTFB & FCP from Navigation/Paint timing
    try {
      const [nav] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
      if (nav?.responseStart) update("TTFB", nav.responseStart);
      const fcp = performance.getEntriesByName("first-contentful-paint")[0];
      if (fcp) update("FCP", fcp.startTime);
    } catch {
      /* ignore */
    }

    // LCP
    let lcpObs: PerformanceObserver | undefined;
    try {
      lcpObs = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const last = entries[entries.length - 1] as PerformanceEntry & { renderTime?: number; loadTime?: number };
        const t = last.renderTime || last.loadTime || last.startTime;
        if (t) update("LCP", t);
      });
      lcpObs.observe({ type: "largest-contentful-paint", buffered: true } as never);
    } catch {
      /* ignore */
    }

    // CLS
    let cls = 0;
    let clsObs: PerformanceObserver | undefined;
    try {
      clsObs = new PerformanceObserver((list) => {
        for (const e of list.getEntries() as (PerformanceEntry & {
          value: number;
          hadRecentInput: boolean;
        })[]) {
          if (!e.hadRecentInput) cls += e.value;
        }
        update("CLS", cls);
      });
      clsObs.observe({ type: "layout-shift", buffered: true } as never);
    } catch {
      /* ignore */
    }

    // INP (approximation: longest event duration)
    let inp = 0;
    let evtObs: PerformanceObserver | undefined;
    try {
      evtObs = new PerformanceObserver((list) => {
        for (const e of list.getEntries() as (PerformanceEntry & { duration: number })[]) {
          if (e.duration > inp) {
            inp = e.duration;
            update("INP", inp);
          }
        }
      });
      evtObs.observe({ type: "event", buffered: true, durationThreshold: 40 } as never);
    } catch {
      /* ignore */
    }

    return () => {
      lcpObs?.disconnect();
      clsObs?.disconnect();
      evtObs?.disconnect();
    };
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
      const vendors = (vendorsRes.data ?? []) as {
        id: string;
        business_name: string | null;
        rating: number | null;
        total_reviews: number | null;
      }[];
      const services = (servicesRes.data ?? []) as {
        id: string;
        name: string | null;
        vendor_id: string | null;
        price: number | null;
      }[];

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
          cur.bookings += 1;
          cur.revenue += amount;
          vendorAgg.set(b.vendor_id, cur);
        }
        if (b.service_id) {
          const cur = serviceAgg.get(b.service_id) ?? { bookings: 0, revenue: 0 };
          cur.bookings += 1;
          cur.revenue += amount;
          serviceAgg.set(b.service_id, cur);
        }
      }

      const topVendors = [...vendorAgg.entries()]
        .map(([id, v]) => ({
          id,
          name: vMap.get(id)?.business_name ?? "Unknown",
          rating: vMap.get(id)?.rating ?? null,
          ...v,
        }))
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 5);

      const topServices = [...serviceAgg.entries()]
        .map(([id, v]) => ({
          id,
          name: sMap.get(id)?.name ?? "Unknown",
          vendor:
            vMap.get(sMap.get(id)?.vendor_id ?? "")?.business_name ?? "—",
          ...v,
        }))
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 5);

      // Top vendors by rating (fallback when no paid bookings)
      const topRated = [...vendors]
        .filter((v) => (v.total_reviews ?? 0) > 0)
        .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
        .slice(0, 5);

      return { topVendors, topServices, topRated, vendorCount: vendors.length, serviceCount: services.length };
    },
  });
}

/* ---------------- Page ---------------- */

const RATING_COLOR: Record<NonNullable<Vital["rating"]>, string> = {
  good: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200",
  ni: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200",
  poor: "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-200",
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
  const live = useLivePresence();
  const vitals = useWebVitals();
  const top = useTopLists();

  const vitalRows: [string, string, string][] = (["LCP", "FCP", "INP", "CLS", "TTFB"] as const).map((k) => {
    const v = vitals[k];
    const display =
      k === "CLS" ? (v.value == null ? "—" : v.value.toFixed(3)) : fmtMs(v.value);
    return [k, display, v.rating ?? "—"];
  });

  const exportCSV = () => {
    downloadCSV(
      `analytics-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Section", "Name", "Bookings", "Revenue / Value", "Extra"],
      [
        ["Live", "Users right now", "", String(live), ""],
        ["Counts", "Vendors", "", String(top.data?.vendorCount ?? 0), ""],
        ["Counts", "Services", "", String(top.data?.serviceCount ?? 0), ""],
        ...vitalRows.map(([k, val, rating]) => ["Web Vitals", k, "", val, rating] as (string | number)[]),
        ...(top.data?.topVendors ?? []).map((v) => ["Top vendor", v.name, v.bookings, money(v.revenue), v.rating ?? ""] as (string | number)[]),
        ...(top.data?.topServices ?? []).map((s) => ["Top service", s.name, s.bookings, money(s.revenue), s.vendor] as (string | number)[]),
        ...(top.data?.topRated ?? []).map((v) => ["Top rated", v.business_name ?? "", v.total_reviews ?? 0, (v.rating ?? 0).toFixed(2), ""] as (string | number)[]),
      ],
    );
  };

  const exportPDF = async () => {
    await downloadPDFReport(
      `analytics-report-${new Date().toISOString().slice(0, 10)}.pdf`,
      "Analytics report",
      "Live presence, page speed, top vendors and services",
      [
        { type: "heading", text: "Overview" },
        {
          type: "kv",
          pairs: [
            ["Live users right now", String(live)],
            ["Vendors", String(top.data?.vendorCount ?? 0)],
            ["Services", String(top.data?.serviceCount ?? 0)],
            ["Page LCP", fmtMs(vitals.LCP.value)],
          ],
        },
        { type: "heading", text: "Core Web Vitals (this session)" },
        {
          type: "table",
          head: ["Metric", "Value", "Rating"],
          body: vitalRows,
        },
        { type: "heading", text: "Top vendors by revenue" },
        {
          type: "table",
          head: ["Vendor", "Bookings", "Revenue"],
          body: (top.data?.topVendors ?? []).map((v) => [v.name, v.bookings, money(v.revenue)]),
        },
        { type: "heading", text: "Top services by revenue" },
        {
          type: "table",
          head: ["Service", "Vendor", "Bookings", "Revenue"],
          body: (top.data?.topServices ?? []).map((s) => [s.name, s.vendor, s.bookings, money(s.revenue)]),
        },
        { type: "heading", text: "Top rated vendors" },
        {
          type: "table",
          head: ["Vendor", "Reviews", "Rating"],
          body: (top.data?.topRated ?? []).map((v) => [v.business_name ?? "—", v.total_reviews ?? 0, (v.rating ?? 0).toFixed(2)]),
        },
      ],
    );
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Insights</p>
          <h1 className="text-3xl font-bold">Analytics</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Live presence, page speed and the vendors / services driving the most business.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={exportCSV}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-border px-3 text-sm font-medium hover:bg-accent"
          >
            <Download className="h-4 w-4" /> Export CSV
          </button>
          <button
            type="button"
            onClick={exportPDF}
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            <FileText className="h-4 w-4" /> Export PDF
          </button>
        </div>
      </header>

      {/* Live presence */}
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm text-muted-foreground">Live users right now</p>
              <p className="mt-1 flex items-baseline gap-2 text-3xl font-bold">
                {live}
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
                </span>
              </p>
            </div>
            <span className="rounded-full bg-accent/40 p-2">
              <Users className="h-5 w-5 text-emerald-600" />
            </span>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Realtime presence on this admin channel.</p>
        </Card>

        <Card className="p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm text-muted-foreground">Vendors</p>
              <p className="mt-1 text-3xl font-bold">{top.data?.vendorCount ?? "—"}</p>
            </div>
            <span className="rounded-full bg-accent/40 p-2">
              <Store className="h-5 w-5 text-primary" />
            </span>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm text-muted-foreground">Services</p>
              <p className="mt-1 text-3xl font-bold">{top.data?.serviceCount ?? "—"}</p>
            </div>
            <span className="rounded-full bg-accent/40 p-2">
              <Briefcase className="h-5 w-5 text-primary" />
            </span>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm text-muted-foreground">Page load</p>
              <p className="mt-1 text-3xl font-bold">{fmtMs(vitals.LCP.value)}</p>
            </div>
            <span className="rounded-full bg-accent/40 p-2">
              <Zap className="h-5 w-5 text-amber-600" />
            </span>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Largest Contentful Paint on this page.</p>
        </Card>
      </section>

      {/* Web Vitals */}
      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
          <Gauge className="h-4 w-4" /> Core Web Vitals (this session)
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {(["LCP", "FCP", "INP", "CLS", "TTFB"] as const).map((k) => {
            const v = vitals[k];
            return (
              <Card key={k} className="p-4">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">{k}</p>
                <p className="mt-1 text-2xl font-bold">
                  {k === "CLS"
                    ? v.value == null
                      ? "—"
                      : v.value.toFixed(3)
                    : fmtMs(v.value)}
                </p>
                {v.rating ? (
                  <span
                    className={cn(
                      "mt-2 inline-block rounded-full px-2 py-0.5 text-xs font-medium capitalize",
                      RATING_COLOR[v.rating],
                    )}
                  >
                    {v.rating === "ni" ? "needs improvement" : v.rating}
                  </span>
                ) : (
                  <span className="mt-2 inline-block text-xs text-muted-foreground">measuring…</span>
                )}
              </Card>
            );
          })}
        </div>
      </section>

      {/* Top lists */}
      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
          <Activity className="h-4 w-4" /> Top performers
        </h2>
        {top.isLoading ? (
          <div className="flex justify-center py-8">
            <LoadingSpinner />
          </div>
        ) : top.error ? (
          <Card className="p-4 text-sm text-rose-700">
            Couldn't load: {(top.error as Error).message}
          </Card>
        ) : (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Top vendors by revenue
              </p>
              <Card className="divide-y divide-border">
                {top.data!.topVendors.length === 0 ? (
                  <p className="p-4 text-sm text-muted-foreground">No paid bookings yet.</p>
                ) : (
                  top.data!.topVendors.map((v) => (
                    <div key={v.id} className="flex items-center justify-between p-3 text-sm">
                      <div className="min-w-0">
                        <p className="truncate font-medium">{v.name}</p>
                        <p className="text-xs text-muted-foreground">{v.bookings} bookings</p>
                      </div>
                      <span className="font-semibold">{money(v.revenue)}</span>
                    </div>
                  ))
                )}
              </Card>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Top services by revenue
              </p>
              <Card className="divide-y divide-border">
                {top.data!.topServices.length === 0 ? (
                  <p className="p-4 text-sm text-muted-foreground">No paid bookings yet.</p>
                ) : (
                  top.data!.topServices.map((s) => (
                    <div key={s.id} className="flex items-center justify-between p-3 text-sm">
                      <div className="min-w-0">
                        <p className="truncate font-medium">{s.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{s.vendor}</p>
                      </div>
                      <span className="font-semibold">{money(s.revenue)}</span>
                    </div>
                  ))
                )}
              </Card>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Top rated vendors
              </p>
              <Card className="divide-y divide-border">
                {top.data!.topRated.length === 0 ? (
                  <p className="p-4 text-sm text-muted-foreground">No rated vendors yet.</p>
                ) : (
                  top.data!.topRated.map((v) => (
                    <div key={v.id} className="flex items-center justify-between p-3 text-sm">
                      <div className="min-w-0">
                        <p className="truncate font-medium">{v.business_name ?? "Vendor"}</p>
                        <p className="text-xs text-muted-foreground">
                          {v.total_reviews ?? 0} reviews
                        </p>
                      </div>
                      <span className="font-semibold">
                        ★ {(v.rating ?? 0).toFixed(1)}
                      </span>
                    </div>
                  ))
                )}
              </Card>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
