import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Users,
  Store,
  ShieldCheck,
  BadgeCheck,
  Image as ImageIcon,
  Settings as SettingsIcon,
  CalendarCheck,
  Wallet,
  FileText,
  ChevronRight,
  ArrowRight,
  Layers,
  type LucideIcon,
} from "lucide-react";

import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { supabase } from "@/lib/supabase";
import { useTranslate } from "@/hooks/useTranslate";

export const Route = createFileRoute("/_admin/admin/")({
  head: () => ({ meta: [{ title: "Admin — Silav Weddings" }] }),
  component: AdminDashboardPage,
});

type Tone = "primary" | "violet" | "emerald" | "amber" | "sky" | "rose";

const TONES: Record<Tone, string> = {
  primary: "bg-primary/12 text-primary",
  violet: "bg-violet-500/12 text-violet-600",
  emerald: "bg-emerald-500/12 text-emerald-600",
  amber: "bg-amber-500/15 text-amber-600",
  sky: "bg-sky-500/12 text-sky-600",
  rose: "bg-rose-500/12 text-rose-600",
};

function StatCard({
  label,
  value,
  icon: Icon,
  tone,
  to,
}: {
  label: string;
  value: number | undefined;
  icon: LucideIcon;
  tone: Tone;
  to: string;
}) {
  return (
    <Link to={to} className="group block">
      <div className="relative h-full overflow-hidden rounded-3xl border border-border/60 bg-card p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
        <div className="flex items-start justify-between">
          <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${TONES[tone]}`}>
            <Icon className="h-5 w-5" strokeWidth={2} />
          </span>
          <ChevronRight className="h-4 w-4 text-muted-foreground/40 transition group-hover:translate-x-0.5 group-hover:text-primary" />
        </div>
        <p className="mt-4 text-3xl font-bold leading-none tracking-tight">{value ?? "—"}</p>
        <p className="mt-1.5 text-xs font-medium text-muted-foreground">{label}</p>
      </div>
    </Link>
  );
}

function AdminDashboardPage() {
  const { t } = useTranslate("common");

  const metrics = useQuery({
    queryKey: ["admin", "metrics", "core"],
    queryFn: async () => {
      const head = { count: "exact" as const, head: true };
      const safe = async (p: PromiseLike<{ count: number | null }>) => {
        try { return (await p).count ?? 0; } catch { return 0; }
      };
      const [users, vendors, approved, pending, services, portfolio] =
        await Promise.all([
          safe(supabase.from("profiles").select("*", head)),
          safe(supabase.from("vendors").select("*", head)),
          safe(
            supabase
              .from("vendors")
              .select("*", head)
              .eq("verification_status", "approved"),
          ),
          safe(
            supabase
              .from("vendors")
              .select("*", head)
              .eq("verification_status", "pending"),
          ),
          safe(supabase.from("vendor_services").select("*", head)),
          safe(supabase.from("vendor_portfolio").select("*", head)),
        ]);
      return { users, vendors, approved, pending, services, portfolio };
    },
  });

  const pending = metrics.data?.pending ?? 0;

  const quickActions: { to: string; label: string; desc: string; icon: LucideIcon; tone: Tone }[] = [
    { to: "/admin/users", label: "Manage users", desc: "Roles, accounts & access", icon: Users, tone: "primary" },
    { to: "/admin/vendors", label: "Manage vendors", desc: "Listings & verification", icon: Store, tone: "violet" },
    { to: "/admin/verification", label: "Verification queue", desc: "Review pending vendors", icon: BadgeCheck, tone: "amber" },
    { to: "/admin/content", label: "Homepage content", desc: "Hero, tiles & moments", icon: FileText, tone: "sky" },
    { to: "/admin/bookings", label: "Bookings", desc: "All reservations", icon: CalendarCheck, tone: "emerald" },
    { to: "/admin/payments", label: "Payments", desc: "Wallet & transactions", icon: Wallet, tone: "rose" },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-brand p-6 text-primary-foreground shadow-lg shadow-primary/20 sm:p-8">
        <div className="pointer-events-none absolute -end-12 -top-14 h-44 w-44 rounded-full bg-white/15 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-12 start-1/3 h-36 w-36 rounded-full bg-fuchsia-300/25 blur-2xl" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-overlay [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:20px_20px]" />

        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest opacity-80">Overview</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
              {t("pages.admin_dashboard")}
            </h1>
            <p className="mt-1.5 max-w-md text-sm opacity-85">
              Manage your marketplace — vendors, bookings and content in one place.
            </p>
          </div>
          <Link
            to="/admin/settings"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-white/15 px-4 text-sm font-semibold ring-1 ring-white/30 backdrop-blur-md transition hover:bg-white/25"
          >
            <SettingsIcon className="h-4 w-4" /> Platform settings
          </Link>
        </div>
      </div>

      {/* Pending verification callout */}
      {pending > 0 && (
        <Link
          to="/admin/verification"
          className="group flex items-center gap-3 rounded-3xl border border-amber-300/60 bg-amber-50 px-5 py-4 text-amber-900 shadow-sm transition hover:shadow-md dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-600">
            <BadgeCheck className="h-5 w-5" />
          </span>
          <span className="flex-1 text-sm font-semibold">
            {pending} vendor{pending === 1 ? "" : "s"} waiting for verification
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wide">
            Review <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
          </span>
        </Link>
      )}

      {/* KPI grid */}
      {metrics.isLoading ? (
        <div className="flex h-40 items-center justify-center">
          <LoadingSpinner />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          <StatCard label="Users" value={metrics.data?.users} icon={Users} tone="primary" to="/admin/users" />
          <StatCard label="Vendors" value={metrics.data?.vendors} icon={Store} tone="violet" to="/admin/vendors" />
          <StatCard label="Approved vendors" value={metrics.data?.approved} icon={ShieldCheck} tone="emerald" to="/admin/vendors" />
          <StatCard label="Pending review" value={metrics.data?.pending} icon={BadgeCheck} tone="amber" to="/admin/verification" />
          <StatCard label="Services" value={metrics.data?.services} icon={Layers} tone="sky" to="/admin/services" />
          <StatCard label="Portfolio photos" value={metrics.data?.portfolio} icon={ImageIcon} tone="rose" to="/admin/content" />
        </div>
      )}

      {/* Quick actions */}
      <div>
        <h2 className="mb-3 px-1 text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
          Quick actions
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {quickActions.map(({ to, label, desc, icon: Icon, tone }) => (
            <Link
              key={to}
              to={to}
              className="group flex items-center gap-3 rounded-3xl border border-border/60 bg-card px-4 py-3.5 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
            >
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${TONES[tone]}`}>
                <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-foreground">{label}</span>
                <span className="block truncate text-xs text-muted-foreground">{desc}</span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/50 transition group-hover:translate-x-0.5 group-hover:text-primary" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
