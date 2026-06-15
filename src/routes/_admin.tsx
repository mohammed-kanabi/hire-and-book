import { createFileRoute, Link, Outlet, redirect, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Users,
  Store,
  BadgeCheck,
  CalendarCheck,
  Wallet,
  Activity,
  Stethoscope,
  FileText,
  Palette,
  Settings as SettingsIcon,
  Home,
  LifeBuoy,
  Briefcase,
  Layers,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import { useDoctorMonitor } from "@/hooks/useDoctorMonitor";

/**
 * Admin gate + admin panel shell with grouped sidebar.
 * Client-only (ssr: false) — depends on Supabase localStorage session.
 */
export const Route = createFileRoute("/_admin")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    const { data: userRes, error: userErr } = await supabase.auth.getUser();
    if (userErr || !userRes.user) {
      throw redirect({ to: "/login", search: { redirect: location.href } });
    }
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", userRes.user.id)
      .maybeSingle();
    if (profile?.role !== "admin") {
      throw redirect({ to: "/" });
    }
  },
  component: AdminLayout,
});

interface AdminTab {
  to: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

interface AdminGroup {
  label?: string;
  tabs: AdminTab[];
}

const ADMIN_GROUPS: AdminGroup[] = [
  {
    tabs: [{ to: "/admin", label: "Overview", icon: LayoutDashboard, exact: true }],
  },
  {
    label: "Manage",
    tabs: [
      { to: "/admin/users", label: "Users", icon: Users },
      { to: "/admin/vendors", label: "Vendors", icon: Store },
      { to: "/admin/event-planners", label: "Planners", icon: Sparkles },
      { to: "/admin/services", label: "Services", icon: Briefcase },
      { to: "/admin/categories", label: "Categories", icon: Layers },
      { to: "/admin/verification", label: "Verify", icon: BadgeCheck },
    ],
  },
  {
    label: "Operations",
    tabs: [
      { to: "/admin/bookings", label: "Bookings", icon: CalendarCheck },
      { to: "/admin/payments", label: "Wallet", icon: Wallet },
      { to: "/admin/analytics", label: "Analytics", icon: Activity },
      { to: "/admin/support", label: "Support", icon: LifeBuoy },
    ],
  },
  {
    label: "Site",
    tabs: [
      { to: "/admin/content", label: "Content", icon: FileText },
      { to: "/admin/theme", label: "Theme", icon: Palette },
    ],
  },
  {
    label: "System",
    tabs: [
      { to: "/admin/doctor", label: "Doctor", icon: Stethoscope },
      { to: "/admin/security", label: "Security", icon: ShieldCheck },
      { to: "/admin/settings", label: "Settings", icon: SettingsIcon },
    ],
  },
];

const ALL_TABS = ADMIN_GROUPS.flatMap((g) => g.tabs);

function AdminLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const monitor = useDoctorMonitor();
  const issueCount = (monitor.data?.warn ?? 0) + (monitor.data?.fail ?? 0);
  const hasFail = (monitor.data?.fail ?? 0) > 0;

  const isActive = (tab: AdminTab) =>
    tab.exact ? pathname === tab.to : pathname === tab.to || pathname.startsWith(tab.to + "/");

  const doctorBadge = (tab: AdminTab) => tab.to === "/admin/doctor" && issueCount > 0;

  return (
    <AppShell fullBleed wide hideMobileTabBar>
      <div dir="ltr" className="flex min-h-[calc(100vh-4rem)] flex-col md:flex-row">
        {/* ===== Mobile: horizontal pill rail ===== */}
        <nav
          aria-label="Admin sections"
          className="sticky top-0 z-10 flex w-full shrink-0 items-center gap-1.5 overflow-x-auto border-b border-border/70 bg-card/85 px-3 py-2.5 backdrop-blur-xl md:hidden"
        >
          {ALL_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = isActive(tab);
            return (
              <Link
                key={tab.to}
                to={tab.to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-all",
                  active
                    ? "bg-gradient-brand text-primary-foreground shadow-md shadow-primary/25"
                    : "bg-muted/60 text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={2} />
                {tab.label}
                {doctorBadge(tab) && (
                  <span
                    className={cn(
                      "inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-bold text-white",
                      hasFail ? "bg-rose-600" : "bg-amber-500",
                    )}
                  >
                    {issueCount > 9 ? "9+" : issueCount}
                  </span>
                )}
              </Link>
            );
          })}
          <Link
            to="/"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-muted/60 px-3.5 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground"
          >
            <Home className="h-4 w-4" strokeWidth={2} /> Store
          </Link>
        </nav>

        {/* ===== Desktop: grouped sidebar ===== */}
        <nav
          aria-label="Admin sections"
          className="hidden w-[76px] shrink-0 flex-col border-e border-border/70 bg-card/50 px-2 py-4 md:flex lg:w-[236px] lg:px-4"
        >
          {/* Panel header */}
          <div className="mb-4 flex items-center gap-2.5 px-1 lg:px-2">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-gradient-brand text-primary-foreground shadow-md shadow-primary/25">
              <ShieldCheck className="h-4.5 w-4.5" />
            </span>
            <div className="hidden min-w-0 lg:block">
              <p className="truncate text-sm font-bold leading-tight">Admin Panel</p>
              <p className="truncate text-[11px] text-muted-foreground">Silav Weddings</p>
            </div>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto">
            {ADMIN_GROUPS.map((group, gi) => (
              <div key={group.label ?? gi}>
                {group.label && (
                  <p className="mb-1 hidden px-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70 lg:block">
                    {group.label}
                  </p>
                )}
                <div className="space-y-0.5">
                  {group.tabs.map((tab) => {
                    const Icon = tab.icon;
                    const active = isActive(tab);
                    const showBadge = doctorBadge(tab);
                    return (
                      <Link
                        key={tab.to}
                        to={tab.to}
                        aria-current={active ? "page" : undefined}
                        title={tab.label}
                        className={cn(
                          "group relative flex items-center justify-center gap-3 rounded-xl px-2 py-2.5 text-sm font-medium transition-all lg:justify-start lg:px-3",
                          active
                            ? "bg-gradient-brand text-primary-foreground shadow-md shadow-primary/25"
                            : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
                        )}
                      >
                        <span className="relative">
                          <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={active ? 2.25 : 1.75} />
                          {showBadge && (
                            <span
                              aria-label={`${issueCount} issue${issueCount === 1 ? "" : "s"}`}
                              className={cn(
                                "absolute -end-1.5 -top-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-bold text-white shadow lg:hidden",
                                hasFail ? "bg-rose-600" : "bg-amber-500",
                              )}
                            >
                              {issueCount > 9 ? "9+" : issueCount}
                            </span>
                          )}
                        </span>
                        <span className="hidden truncate lg:inline">{tab.label}</span>
                        {showBadge && (
                          <span
                            className={cn(
                              "ms-auto hidden rounded-full px-1.5 py-0.5 text-[10px] font-bold lg:inline-flex",
                              active
                                ? "bg-white/25 text-white"
                                : hasFail
                                  ? "bg-rose-100 text-rose-700"
                                  : "bg-amber-100 text-amber-800",
                            )}
                          >
                            {issueCount}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Pinned: back to store */}
          <div className="mt-4 border-t border-border/60 pt-3">
            <Link
              to="/"
              className="flex items-center justify-center gap-3 rounded-xl px-2 py-2.5 text-sm font-medium text-muted-foreground transition hover:bg-muted/70 hover:text-foreground lg:justify-start lg:px-3"
            >
              <Home className="h-[18px] w-[18px] shrink-0" strokeWidth={1.75} />
              <span className="hidden truncate lg:inline">Back to store</span>
            </Link>
          </div>
        </nav>

        {/* Content */}
        <div className="min-w-0 flex-1 bg-muted/20 px-4 py-6 lg:px-10 lg:py-8">
          <Outlet />
        </div>
      </div>
    </AppShell>
  );
}
