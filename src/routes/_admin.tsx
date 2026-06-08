import { createFileRoute, Link, Outlet, redirect, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Users,
  Store,
  BadgeCheck,
  CalendarCheck,
  CreditCard,
  FileText,
  Palette,
  Settings as SettingsIcon,
  Home,
  LifeBuoy,
  type LucideIcon,
} from "lucide-react";


import { AppShell } from "@/components/layout/AppShell";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";

/**
 * Admin gate + admin panel shell — "Editorial Calm" (Claude Opus inspired).
 * Paper-cream surfaces, hairline borders, clay-coral accent, serif headings.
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
  { to: "/admin/verification", label: "Verify", icon: BadgeCheck },
  { to: "/admin/bookings", label: "Bookings", icon: CalendarCheck },
  { to: "/admin/payments", label: "Payments", icon: CreditCard },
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
      <div className="claude-admin flex min-h-[calc(100vh-4rem)] bg-[#FBF9F6] text-[#3A3335]">
        {/* Vertical tab rail — editorial calm */}
        <nav
          aria-label="Admin sections"
          className="sticky top-0 z-10 flex w-[78px] shrink-0 flex-col gap-1 border-r border-[#E8E2DA] bg-[#FAF7F2] px-1.5 py-5 lg:w-[220px] lg:items-stretch lg:px-3 lg:py-7"
        >
          {/* Brand mark */}
          <div className="mb-3 flex items-center justify-center lg:justify-start lg:px-1">
            <span
              aria-hidden
              className="h-7 w-7 rounded-sm bg-[#D97757]"
            />
            <span
              className="ml-2 hidden text-base italic tracking-tight text-[#3A3335] lg:inline"
              style={{ fontFamily: "'Newsreader', serif" }}
            >
              Silav admin
            </span>
          </div>

          {ADMIN_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = isActive(tab);
            return (
              <Link
                key={tab.to}
                to={tab.to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative flex flex-col items-center gap-1 rounded-lg px-1 py-2 text-[10px] font-medium transition-colors lg:flex-row lg:gap-3 lg:px-3 lg:py-2.5 lg:text-sm",
                  active
                    ? "bg-[#F2EDE4] text-[#D97757]"
                    : "text-[#8C857D] hover:bg-[#F2EDE4] hover:text-[#3A3335]",
                )}
                style={{ fontFamily: "'Inter', system-ui, sans-serif" }}
              >
                <Icon
                  className="h-5 w-5 shrink-0"
                  strokeWidth={1.5}
                />
                <span className="truncate leading-tight">{tab.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Content */}
        <div
          className="min-w-0 flex-1 px-5 py-8 lg:px-10 lg:py-10"
          style={{ fontFamily: "'Inter', system-ui, sans-serif" }}
        >
          <Outlet />
        </div>
      </div>
    </AppShell>
  );
}
