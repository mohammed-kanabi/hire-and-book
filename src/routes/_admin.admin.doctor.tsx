import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import {
  Stethoscope,
  Database,
  ShieldCheck,
  HardDrive,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ImageIcon,
  Search,
  RefreshCw,
} from "lucide-react";

import { supabase } from "@/lib/supabase";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_admin/admin/doctor")({
  head: () => ({ meta: [{ title: "Doctor — Admin" }] }),
  component: AdminDoctorPage,
});

type Status = "ok" | "warn" | "fail";
type Check = {
  id: string;
  label: string;
  status: Status;
  detail?: string;
  meta?: string;
};

/* ---------------- Reachability: DB / Auth / Storage ---------------- */

function useReachability() {
  return useQuery({
    queryKey: ["admin", "doctor", "reachability"],
    queryFn: async (): Promise<Check[]> => {
      const checks: Check[] = [];

      const t0 = performance.now();
      const dbRes = await supabase.from("profiles").select("id", { count: "exact", head: true });
      const dbMs = Math.round(performance.now() - t0);
      checks.push({
        id: "db",
        label: "Database reachable",
        status: dbRes.error ? "fail" : dbMs > 1500 ? "warn" : "ok",
        detail: dbRes.error ? dbRes.error.message : `Responded in ${dbMs} ms`,
        meta: dbRes.error ? undefined : `${dbRes.count ?? 0} profiles`,
      });

      const a0 = performance.now();
      const auth = await supabase.auth.getUser();
      const aMs = Math.round(performance.now() - a0);
      checks.push({
        id: "auth",
        label: "Auth reachable",
        status: auth.error ? "fail" : "ok",
        detail: auth.error ? auth.error.message : `Signed in as ${auth.data.user?.email ?? "—"} (${aMs} ms)`,
      });

      const s0 = performance.now();
      const storage = await supabase.storage.listBuckets();
      const sMs = Math.round(performance.now() - s0);
      checks.push({
        id: "storage",
        label: "Storage reachable",
        status: storage.error ? "fail" : "ok",
        detail: storage.error ? storage.error.message : `${storage.data?.length ?? 0} buckets in ${sMs} ms`,
      });

      return checks;
    },
  });
}

/* ---------------- Data integrity & security ---------------- */

function useDataIntegrity() {
  return useQuery({
    queryKey: ["admin", "doctor", "integrity"],
    queryFn: async (): Promise<Check[]> => {
      const checks: Check[] = [];
      const head = { count: "exact" as const, head: true };

      const [
        vendorsTotal,
        vendorsNoUser,
        vendorsNoName,
        vendorsPending,
        servicesTotal,
        servicesOrphan,
        bookingsTotal,
        bookingsNoVendor,
        bookingsNoPrice,
        portfolioTotal,
        profilesTotal,
        profilesAdmins,
      ] = await Promise.all([
        supabase.from("vendors").select("id", head),
        supabase.from("vendors").select("id", head).is("user_id", null),
        supabase.from("vendors").select("id", head).is("business_name", null),
        supabase.from("vendors").select("id", head).eq("verification_status", "pending"),
        supabase.from("vendor_services").select("id", head),
        supabase.from("vendor_services").select("id", head).is("vendor_id", null),
        supabase.from("bookings").select("id", head),
        supabase.from("bookings").select("id", head).is("vendor_id", null),
        supabase.from("bookings").select("id", head).is("total_price", null),
        supabase.from("vendor_portfolio").select("id", head),
        supabase.from("profiles").select("id", head),
        supabase.from("profiles").select("id", head).eq("role", "admin"),
      ]);

      const cnt = (r: { count: number | null }) => r.count ?? 0;

      checks.push({ id: "vendors-no-user",  label: "Vendors missing owner",       status: cnt(vendorsNoUser) === 0 ? "ok" : "warn",  detail: `${cnt(vendorsNoUser)} of ${cnt(vendorsTotal)} vendors have no user_id` });
      checks.push({ id: "vendors-no-name",  label: "Vendors missing business name", status: cnt(vendorsNoName) === 0 ? "ok" : "warn",  detail: `${cnt(vendorsNoName)} vendor(s) have no business_name` });
      checks.push({ id: "vendors-pending",  label: "Pending vendor verification",  status: cnt(vendorsPending) === 0 ? "ok" : "warn", detail: `${cnt(vendorsPending)} vendor(s) waiting for review` });
      checks.push({ id: "services-orphan",  label: "Orphan services",              status: cnt(servicesOrphan) === 0 ? "ok" : "warn", detail: `${cnt(servicesOrphan)} of ${cnt(servicesTotal)} services have no vendor_id` });
      checks.push({ id: "bookings-no-vendor", label: "Bookings missing vendor",    status: cnt(bookingsNoVendor) === 0 ? "ok" : "warn", detail: `${cnt(bookingsNoVendor)} of ${cnt(bookingsTotal)} bookings have no vendor_id` });
      checks.push({ id: "bookings-no-price", label: "Bookings missing price",      status: cnt(bookingsNoPrice) === 0 ? "ok" : "warn", detail: `${cnt(bookingsNoPrice)} booking(s) have no total_price` });
      checks.push({ id: "portfolio",        label: "Portfolio entries",             status: "ok",                                       detail: `${cnt(portfolioTotal)} portfolio rows` });
      checks.push({ id: "admins",           label: "Admin accounts",               status: cnt(profilesAdmins) === 0 ? "fail" : cnt(profilesAdmins) > 5 ? "warn" : "ok", detail: `${cnt(profilesAdmins)} admin / ${cnt(profilesTotal)} users` });

      return checks;
    },
  });
}

/* ---------------- Front-end / SEO checks ---------------- */

function useFrontendChecks() {
  const [checks, setChecks] = useState<Check[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      const out: Check[] = [];

      const title = document.title?.trim() ?? "";
      out.push({ id: "seo-title", label: "Page title", status: title.length === 0 ? "fail" : title.length > 60 ? "warn" : "ok", detail: title || "Missing <title>" });
      const desc = document.querySelector('meta[name="description"]')?.getAttribute("content")?.trim() ?? "";
      out.push({ id: "seo-desc", label: "Meta description", status: !desc ? "warn" : desc.length > 160 ? "warn" : "ok", detail: desc || "Missing meta description on this page" });
      const h1s = document.querySelectorAll("h1");
      out.push({ id: "seo-h1", label: "Single H1 on page", status: h1s.length === 1 ? "ok" : "warn", detail: `${h1s.length} <h1> element(s)` });
      const viewport = document.querySelector('meta[name="viewport"]')?.getAttribute("content");
      out.push({ id: "seo-viewport", label: "Responsive viewport", status: viewport ? "ok" : "fail", detail: viewport ?? "Missing viewport meta" });

      const icon = document.querySelector('link[rel~="icon"]') as HTMLLinkElement | null;
      let faviconStatus: Status = "warn";
      let faviconDetail = "No favicon link tag";
      if (icon?.href) {
        try {
          const res = await fetch(icon.href, { method: "HEAD" });
          faviconStatus = res.ok ? "ok" : "warn";
          faviconDetail = res.ok ? icon.href : `Favicon returned ${res.status}`;
        } catch { faviconStatus = "warn"; faviconDetail = "Favicon fetch failed"; }
      }
      out.push({ id: "favicon", label: "Favicon loads", status: faviconStatus, detail: faviconDetail });

      const imgs = Array.from(document.images);
      const broken = imgs.filter((i) => i.complete && i.naturalWidth === 0 && i.getAttribute("src"));
      const missingAlt = imgs.filter((i) => !i.alt && i.getAttribute("src"));
      out.push({ id: "broken-images", label: "Broken images on this page", status: broken.length === 0 ? "ok" : "fail", detail: `${broken.length} broken / ${imgs.length} total` });
      out.push({ id: "img-alt", label: "Images missing alt text", status: missingAlt.length === 0 ? "ok" : "warn", detail: `${missingAlt.length} image(s) without alt` });

      try {
        const r = await fetch("/robots.txt", { method: "HEAD" });
        out.push({ id: "robots", label: "robots.txt", status: r.ok ? "ok" : "warn", detail: r.ok ? "Found" : `Status ${r.status}` });
      } catch { out.push({ id: "robots", label: "robots.txt", status: "warn", detail: "Fetch failed" }); }

      try {
        const m = await fetch("/manifest.webmanifest", { method: "HEAD" });
        out.push({ id: "manifest", label: "Web app manifest", status: m.ok ? "ok" : "warn", detail: m.ok ? "Found" : `Status ${m.status}` });
      } catch { out.push({ id: "manifest", label: "Web app manifest", status: "warn", detail: "Fetch failed" }); }

      out.push({ id: "https", label: "Served over HTTPS", status: location.protocol === "https:" || location.hostname === "localhost" ? "ok" : "fail", detail: location.protocol });
      const supaUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined) ?? "";
      out.push({ id: "supa-https", label: "Backend uses HTTPS", status: supaUrl.startsWith("https://") ? "ok" : supaUrl ? "fail" : "warn", detail: supaUrl || "No backend URL configured" });

      if (!cancelled) setChecks(out);
    };
    void run();
    return () => { cancelled = true; };
  }, []);

  return checks;
}

/* ---------------- UI ---------------- */

const STATUS_STYLES: Record<Status, { dot: string; pill: string; Icon: typeof CheckCircle2 }> = {
  ok:   { dot: "bg-emerald-500", pill: "bg-emerald-500/12 text-emerald-600 border-emerald-500/20", Icon: CheckCircle2 },
  warn: { dot: "bg-amber-500",   pill: "bg-amber-500/12 text-amber-600 border-amber-500/20",       Icon: AlertTriangle },
  fail: { dot: "bg-rose-500",    pill: "bg-rose-500/12 text-rose-600 border-rose-500/20",           Icon: XCircle },
};

function CheckRow({ check }: { check: Check }) {
  const s = STATUS_STYLES[check.status];
  const Icon = s.Icon;
  return (
    <div className="flex items-start gap-3 px-5 py-3.5 text-sm">
      <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", s.dot)} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-medium">{check.label}</p>
          <span className={cn("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium", s.pill)}>
            <Icon className="h-3 w-3" />
            {check.status === "ok" ? "Healthy" : check.status === "warn" ? "Warning" : "Failed"}
          </span>
        </div>
        {check.detail && <p className="mt-0.5 text-xs text-muted-foreground">{check.detail}</p>}
      </div>
      {check.meta && <span className="text-xs text-muted-foreground">{check.meta}</span>}
    </div>
  );
}

function Section({
  title,
  icon: Icon,
  checks,
  loading,
}: {
  title: string;
  icon: typeof Database;
  checks: Check[] | null | undefined;
  loading?: boolean;
}) {
  const summary = (() => {
    if (!checks) return null;
    const fail = checks.filter((c) => c.status === "fail").length;
    const warn = checks.filter((c) => c.status === "warn").length;
    if (fail) return { status: "fail" as Status, label: `${fail} failing` };
    if (warn) return { status: "warn" as Status, label: `${warn} warning${warn > 1 ? "s" : ""}` };
    return { status: "ok" as Status, label: "All healthy" };
  })();

  return (
    <section className="space-y-2">
      <div className="flex items-center justify-between px-1">
        <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          <Icon className="h-3.5 w-3.5" /> {title}
        </h2>
        {summary && (
          <span className={cn("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium", STATUS_STYLES[summary.status].pill)}>
            {summary.label}
          </span>
        )}
      </div>
      <div className="overflow-hidden rounded-3xl border border-border/60 bg-card shadow-sm">
        {loading || !checks ? (
          <div className="flex justify-center p-8"><LoadingSpinner /></div>
        ) : checks.length === 0 ? (
          <p className="p-5 text-sm text-muted-foreground">No checks ran.</p>
        ) : (
          checks.map((c, i) => (
            <div key={c.id} className={cn(i !== 0 && "border-t border-border/50")}>
              <CheckRow check={c} />
            </div>
          ))
        )}
      </div>
    </section>
  );
}

function AdminDoctorPage() {
  const reach     = useReachability();
  const integrity = useDataIntegrity();
  const frontend  = useFrontendChecks();

  const all: Check[] = [...(reach.data ?? []), ...(integrity.data ?? []), ...(frontend ?? [])];
  const fail    = all.filter((c) => c.status === "fail").length;
  const warn    = all.filter((c) => c.status === "warn").length;
  const ok      = all.filter((c) => c.status === "ok").length;
  const overall: Status = fail ? "fail" : warn ? "warn" : "ok";

  const OverallIcon = STATUS_STYLES[overall].Icon;

  const refresh = () => {
    void reach.refetch();
    void integrity.refetch();
    window.location.reload();
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">

      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-brand p-6 text-primary-foreground shadow-lg shadow-primary/20 sm:p-8">
        <div className="pointer-events-none absolute -end-12 -top-14 h-44 w-44 rounded-full bg-white/15 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-12 start-1/3 h-36 w-36 rounded-full bg-fuchsia-300/25 blur-2xl" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-overlay [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:20px_20px]" />
        <div className="relative flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest opacity-75">Health</p>
            <h1 className="mt-1 text-2xl font-bold sm:text-3xl">Doctor</h1>
            <p className="mt-1.5 text-sm opacity-80">
              Automated checks for backend reachability, data integrity, security and SEO basics.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={refresh}
              className="inline-flex h-10 items-center gap-2 rounded-2xl bg-white/20 px-4 text-sm font-semibold transition hover:bg-white/30"
            >
              <RefreshCw className="h-4 w-4" /> Re-run
            </button>
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/20">
              <Stethoscope className="h-6 w-6" />
            </span>
          </div>
        </div>
      </div>

      {/* Overall summary */}
      <div className={cn(
        "overflow-hidden rounded-3xl border border-border/60 bg-card p-5 shadow-sm",
        overall === "ok"   && "border-emerald-500/30",
        overall === "warn" && "border-amber-500/30",
        overall === "fail" && "border-rose-500/30",
      )}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className={cn("flex h-11 w-11 items-center justify-center rounded-2xl", STATUS_STYLES[overall].pill)}>
              <OverallIcon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs text-muted-foreground">Overall status</p>
              <p className="text-base font-semibold">
                {overall === "ok" ? "Everything looks healthy" : overall === "warn" ? "Some warnings to review" : "Action required"}
              </p>
            </div>
          </div>
          <div className="flex gap-2 text-xs">
            <span className="rounded-full border border-emerald-500/20 bg-emerald-500/12 px-3 py-1.5 font-medium text-emerald-600">{ok} healthy</span>
            <span className="rounded-full border border-amber-500/20 bg-amber-500/12 px-3 py-1.5 font-medium text-amber-600">{warn} warning{warn === 1 ? "" : "s"}</span>
            <span className="rounded-full border border-rose-500/20 bg-rose-500/12 px-3 py-1.5 font-medium text-rose-600">{fail} failing</span>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Backend reachability"  icon={Database}    checks={reach.data}     loading={reach.isLoading} />
        <Section title="Security & permissions" icon={ShieldCheck} checks={(frontend ?? []).filter((c) => ["https", "supa-https"].includes(c.id))} />
        <Section title="Data integrity"         icon={HardDrive}   checks={integrity.data} loading={integrity.isLoading} />
        <Section title="Images & assets"        icon={ImageIcon}   checks={(frontend ?? []).filter((c) => ["broken-images", "img-alt", "favicon", "manifest"].includes(c.id))} />
        <Section title="SEO basics"             icon={Search}      checks={(frontend ?? []).filter((c) => ["seo-title", "seo-desc", "seo-h1", "seo-viewport", "robots"].includes(c.id))} />
      </div>

      {(reach.error || integrity.error) && (
        <div className="rounded-3xl border border-rose-500/30 bg-rose-500/8 p-4 text-sm text-rose-600">
          {(reach.error as Error)?.message ?? (integrity.error as Error)?.message}
        </div>
      )}
    </div>
  );
}
