import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard, CalendarCheck, MessageCircle, User, Settings,
  Shield, Users, Store, FileText, CreditCard, BadgeCheck,
  ChevronsLeft, ChevronsRight,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { useTranslate } from "@/hooks/useTranslate";
import { cn } from "@/lib/utils";

interface SidebarItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

export function Sidebar() {
  const { t, isRTL } = useTranslate("common");
  const { isAuthenticated, isAdmin } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  if (!isAuthenticated) return null;

  const customer: SidebarItem[] = [
    { to: "/dashboard", label: t("nav.dashboard"), icon: LayoutDashboard },
    { to: "/bookings", label: t("nav.my_bookings"), icon: CalendarCheck },
    { to: "/messages", label: t("nav.messages"), icon: MessageCircle },
    { to: "/profile", label: t("nav.profile"), icon: User },
    { to: "/settings", label: t("nav.settings"), icon: Settings },
  ];

  const admin: SidebarItem[] = [
    { to: "/admin", label: t("pages.admin_dashboard"), icon: Shield },
    { to: "/admin/users", label: t("nav.users"), icon: Users },
    { to: "/admin/vendors", label: t("nav.vendors"), icon: Store },
    { to: "/admin/bookings", label: t("pages.admin_bookings"), icon: CalendarCheck },
    { to: "/admin/payments", label: t("nav.payments"), icon: CreditCard },
    { to: "/admin/content", label: t("nav.content"), icon: FileText },
    { to: "/admin/verification", label: t("nav.verification"), icon: BadgeCheck },
    { to: "/admin/settings", label: t("nav.settings"), icon: Settings },
  ];

  const ChevronCollapse = isRTL ? ChevronsRight : ChevronsLeft;
  const ChevronExpand = isRTL ? ChevronsLeft : ChevronsRight;

  return (
    <aside
      className={cn(
        "sticky top-16 hidden h-[calc(100vh-4rem)] shrink-0 border-e border-border bg-card transition-[width] md:block",
        collapsed ? "w-16" : "w-60",
      )}
      aria-label="Sidebar"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-end p-2">
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            {collapsed ? <ChevronExpand className="h-4 w-4" /> : <ChevronCollapse className="h-4 w-4" />}
          </button>
        </div>
        <nav className="flex-1 space-y-0.5 overflow-y-auto p-2">
          {customer.map((item) => (
            <SidebarLink key={item.to} item={item} active={isActive(pathname, item.to)} collapsed={collapsed} />
          ))}
          {isAdmin && (
            <>
              <div className={cn("mt-4 mb-1 px-2 text-xs font-semibold uppercase text-muted-foreground", collapsed && "sr-only")}>
                {t("nav.admin")}
              </div>
              {admin.map((item) => (
                <SidebarLink key={item.to} item={item} active={isActive(pathname, item.to)} collapsed={collapsed} />
              ))}
            </>
          )}
        </nav>
      </div>
    </aside>
  );
}

function isActive(pathname: string, to: string): boolean {
  if (to === "/admin") return pathname === "/admin";
  return pathname === to || pathname.startsWith(to + "/");
}

function SidebarLink({ item, active, collapsed }: { item: SidebarItem; active: boolean; collapsed: boolean }) {
  const Icon = item.icon;
  return (
    <Link
      to={item.to}
      title={collapsed ? item.label : undefined}
      className={cn(
        "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
        active
          ? "bg-primary/10 text-primary"
          : "text-muted-foreground hover:bg-accent hover:text-foreground",
        collapsed && "justify-center px-0",
      )}
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden />
      {!collapsed && <span className="truncate">{item.label}</span>}
    </Link>
  );
}
