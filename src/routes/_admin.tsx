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
  { to: "/admin/verification", label: "Verify", icon: BadgeCheck },
  { to: "/admin/bookings", label: "Bookings", icon: CalendarCheck },
  { to: "/admin/payments", label: "Wallet", icon: Wallet },
  { to: "/admin/analytics", label: "Analytics", icon: Activity },
  { to: "/admin/doctor", label: "Doctor", icon: Stethoscope },
  { to: "/admin/content", label: "Content", icon: FileText },
  { to: "/admin/support", label: "Support", icon: LifeBuoy },
  { to: "/admin/theme", label: "Theme", icon: Palette },
  { to: "/admin/settings", label: "Settings", icon: SettingsIcon },
  { to: "/", label: "Back to store", icon: Home },

];

function AdminLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const isActive = (tab: AdminTab) =>
    tab.exact ? pathname === tab.to : pathname === tab.to || pathname.startsWith(tab.to + "/");

  return (
    <AppShell fullBleed wide hideMobileTabBar>
      <div className="flex min-h-[calc(100vh-4rem)]">
        {/* Vertical tab rail */}
        <nav
          aria-label="Admin sections"
          className="sticky top-0 z-10 flex w-[72px] shrink-0 flex-col gap-1 border-r border-border bg-card/60 px-1.5 py-3 backdrop-blur lg:w-[220px] lg:px-3 lg:py-6"
        >
          {ADMIN_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = isActive(tab);
            return (
              <Link
                key={tab.to}
                to={tab.to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative flex flex-col items-center gap-1 rounded-xl px-1 py-2 text-[10px] font-medium transition lg:flex-row lg:gap-3 lg:px-3 lg:py-2.5 lg:text-sm",
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "absolute left-0 top-1/2 h-6 w-0.5 -translate-y-1/2 rounded-r-full transition-all",
                    active ? "bg-primary opacity-100" : "opacity-0",
                  )}
                />
                <Icon className="h-5 w-5 shrink-0" strokeWidth={1.75} />
                <span className="truncate leading-tight">{tab.label}</span>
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
