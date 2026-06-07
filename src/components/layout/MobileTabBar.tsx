import { Link, useRouterState } from "@tanstack/react-router";
import { House, Store, Search, CalendarHeart, CircleUserRound, ShieldCheck, type LucideIcon } from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { useTranslate } from "@/hooks/useTranslate";
import { cn } from "@/lib/utils";

interface Tab {
  to: string;
  label: string;
  icon: LucideIcon;
}

/** Native-app-style fixed bottom navigation. Always visible. */
export function MobileTabBar() {
  const { t } = useTranslate("common");
  const { isAuthenticated, isAdmin } = useAuth();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const tabs: Tab[] = [
    { to: "/", label: t("nav.home"), icon: House },
    { to: "/vendors", label: t("nav.vendors"), icon: Store },
    { to: "/search", label: t("nav.search", { defaultValue: "Search" }), icon: Search },
    {
      to: isAuthenticated ? "/bookings" : "/login",
      label: t("nav.my_bookings"),
      icon: CalendarHeart,
    },
    ...(isAdmin
      ? [{ to: "/admin", label: t("nav.admin", { defaultValue: "Admin" }), icon: ShieldCheck }]
      : []),
    {
      to: isAuthenticated ? "/profile" : "/login",
      label: isAuthenticated ? t("nav.profile") : t("nav.sign_in"),
      icon: CircleUserRound,
    },
  ].filter((tab, idx, arr) => arr.findIndex((t) => t.to === tab.to) === idx);

  const isActive = (to: string) =>
    to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(to + "/");

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[400px] safe-bottom px-4 pb-4 pt-1"
    >
      <ul
        className="relative flex items-stretch justify-between rounded-[32px] border border-white/40 bg-background/70 p-2 shadow-[var(--shadow-tabbar)] backdrop-blur-2xl supports-[backdrop-filter]:bg-background/60"
      >
        {/* Subtle gradient sheen */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[32px] bg-gradient-to-b from-white/40 via-transparent to-transparent"
        />
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = isActive(tab.to);
          return (
            <li key={tab.to} className="relative z-10 flex-1">
              <Link
                to={tab.to}
                className={cn(
                  "group relative flex flex-col items-center justify-center gap-1 rounded-2xl px-1 py-1 text-[10px] font-medium transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                  active
                    ? "text-primary"
                    : "text-foreground/70 opacity-60 hover:opacity-100 active:scale-95",
                )}
                aria-current={active ? "page" : undefined}
              >
                {/* Top active indicator dot */}
                <span
                  aria-hidden
                  className={cn(
                    "absolute -top-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-amber-500 transition-all duration-300",
                    active ? "scale-100 opacity-100" : "scale-0 opacity-0",
                  )}
                />
                <span
                  aria-hidden
                  className={cn(
                    "relative flex h-10 w-10 items-center justify-center rounded-full transition-all duration-300",
                    active
                      ? "bg-primary text-primary-foreground shadow-lg shadow-primary/30"
                      : "bg-transparent group-hover:bg-accent/70 group-active:scale-90",
                  )}
                >
                  <Icon
                    className="h-5 w-5 transition-all duration-300"
                    strokeWidth={1.5}
                  />
                </span>
                <span
                  className={cn(
                    "truncate text-[10px] tracking-tight transition-all duration-300",
                    active ? "font-semibold text-primary" : "font-medium",
                  )}
                >
                  {tab.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}