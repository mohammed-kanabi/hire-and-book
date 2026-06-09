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

  type LucideIcon,
} from "lucide-react";


import { AppShell } from "@/components/layout/AppShell";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import { useDoctorMonitor } from "@/hooks/useDoctorMonitor";

/**
 * Admin gate + admin panel shell with vertical tab rail.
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

const ADMIN_TABS: AdminTab[] = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/vendors", label: "Vendors", icon: Store },
  { to: "/admin/services", label: "Services", icon: Briefcase },
  { to: "/admin/categories", label: "Categories", icon: Layers },

  { to: "/admin/verification", label: "Verify", icon: BadgeCheck },
  { to: "/admin/bookings", label: "Bookings", icon: CalendarCheck },
  { to: "/admin/payments", label: "Wallet", icon: Wallet },
  { to: "/admin/analytics", label: "Analytics", icon: Activity },
  { to: "/admin/doctor", label: "Doctor", icon: Stethoscope },
  { to: "/admin/content", label: "Content", icon: FileText },
  { to: "/admin/support", label: "Support", icon: LifeBuoy },
  { to: "/admin/theme", label: "Theme", icon: Palette },
  { to: "/admin/security", label: "Security", icon: ShieldCheck },
  { to: "/admin/settings", label: "Settings", icon: SettingsIcon },
  { to: "/", label: "Back to store", icon: Home },

];

function AdminLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const monitor = useDoctorMonitor();
  const issueCount = (monitor.data?.warn ?? 0) + (monitor.data?.fail ?? 0);
  const hasFail = (monitor.data?.fail ?? 0) > 0;

  const isActive = (tab: AdminTab) =>
    tab.exact ? pathname === tab.to : pathname === tab.to || pathname.startsWith(tab.to + "/");

  return (
    <AppShell fullBleed wide hideMobileTabBar>
      <div dir="ltr" className="flex min-h-[calc(100vh-4rem)] flex-col md:flex-row">

        {/* Tab rail: horizontal scroll on mobile, vertical on md+ */}
        <nav
          aria-label="Admin sections"
          className="sticky top-0 z-10 flex w-full shrink-0 flex-row gap-1 overflow-x-auto border-b border-border bg-card/80 px-2 py-2 backdrop-blur md:w-[72px] md:flex-col md:overflow-visible md:border-b-0 md:border-e md:px-1.5 md:py-3 lg:w-[220px] lg:px-3 lg:py-6"
        >
          {ADMIN_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = isActive(tab);
            const showBadge = tab.to === "/admin/doctor" && issueCount > 0;
            return (
              <Link
                key={tab.to}
                to={tab.to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative flex shrink-0 flex-col items-center gap-1 rounded-xl px-2 py-2 text-[10px] font-medium transition md:px-1 lg:flex-row lg:gap-3 lg:px-3 lg:py-2.5 lg:text-sm",
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "absolute bottom-0 start-1/2 h-0.5 w-6 -translate-x-1/2 rounded-t-full transition-all md:bottom-auto md:start-0 md:top-1/2 md:h-6 md:w-0.5 md:-translate-x-0 md:-translate-y-1/2 md:rounded-e-full md:rounded-t-none",
                    active ? "bg-primary opacity-100" : "opacity-0",
                  )}
                />
                <span className="relative">
                  <Icon className="h-5 w-5 shrink-0" strokeWidth={1.75} />
                  {showBadge ? (
                    <span
                      aria-label={`${issueCount} issue${issueCount === 1 ? "" : "s"}`}
                      className={cn(
                        "absolute -end-1.5 -top-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-semibold text-white shadow",
                        hasFail ? "bg-rose-600" : "bg-amber-500",
                      )}
                    >
                      {issueCount > 9 ? "9+" : issueCount}
                    </span>
                  ) : null}
                </span>
                <span className="truncate leading-tight">{tab.label}</span>
                {showBadge ? (
                  <span
                    className={cn(
                      "ms-auto hidden rounded-full px-1.5 py-0.5 text-[10px] font-semibold lg:inline-flex",
                      hasFail
                        ? "bg-rose-100 text-rose-700"
                        : "bg-amber-100 text-amber-800",
                    )}
                  >
                    {issueCount}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        {/* Content */}
        <div className="min-w-0 flex-1 px-4 py-6 lg:px-10 lg:py-10">
          <Outlet />
        </div>
      </div>
    </AppShell>
  );
}

