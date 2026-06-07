import { Link, useRouterState } from "@tanstack/react-router";
import { HomeIcon, Storefront, MagnifyingGlass, CalendarDots, UserCircle } from "@phosphor-icons/react";
import type { LucideIcon } from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { useTranslate } from "@/hooks/useTranslate";
import { cn } from "@/lib/utils";

interface Tab {
  to: string;
  label: string;
  icon: React.ComponentType<{ size?: number; weight?: string; className?: string }>;
}

/** Native-app-style fixed bottom navigation. Always visible. */
export function MobileTabBar() {
  const { t } = useTranslate("common");
  const { isAuthenticated } = useAuth();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const tabs: Tab[] = [
    { to: "/", label: t("nav.home"), icon: HomeIcon },
    { to: "/vendors", label: t("nav.vendors"), icon: Storefront },
    { to: "/search", label: t("nav.search", { defaultValue: "Search" }), icon: MagnifyingGlass },
    {
      to: isAuthenticated ? "/bookings" : "/login",
      label: t("nav.my_bookings"),
      icon: CalendarDots,
    },
    {
      to: isAuthenticated ? "/profile" : "/login",
      label: isAuthenticated ? t("nav.profile") : t("nav.sign_in"),
      icon: UserCircle,
    },
  ];

  const isActive = (to: string) =>
    to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(to + "/");

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[460px] safe-bottom px-3 pb-3 pt-1"
    >
      <ul
        className="relative flex items-stretch justify-around overflow-hidden rounded-[28px] border border-white/40 bg-white/70 px-2 py-2 shadow-[0_20px_50px_-20px_rgba(20,83,45,0.35),0_4px_12px_-4px_rgba(20,83,45,0.15),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-2xl supports-[backdrop-filter]:bg-white/55"
      >
        {/* Subtle gradient sheen */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[28px] bg-gradient-to-b from-white/40 via-transparent to-transparent"
        />
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = isActive(tab.to);
          return (
            <li key={tab.to} className="relative z-10 flex-1">
              <Link
                to={tab.to}
                className={cn(
                  "group relative flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl px-1 py-1 text-[10px] font-medium transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                  active
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground active:scale-95",
                )}
                aria-current={active ? "page" : undefined}
              >
                {/* Top active indicator dot */}
                <span
                  aria-hidden
                  className={cn(
                    "absolute -top-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-secondary transition-all duration-300",
                    active ? "scale-100 opacity-100" : "scale-0 opacity-0",
                  )}
                />
                <span
                  aria-hidden
                  className={cn(
                    "relative flex h-10 w-10 items-center justify-center rounded-2xl transition-all duration-300",
                    active
                      ? "bg-gradient-to-br from-primary to-primary/80 text-white shadow-[0_8px_20px_-6px_oklch(var(--primary)/0.55),inset_0_1px_0_rgba(255,255,255,0.25)] -translate-y-0.5"
                      : "bg-transparent group-hover:bg-accent/70 group-active:scale-90",
                  )}
                >
                  <Icon
                    size={22}
                    weight={active ? "fill" : "regular"}
                    className="transition-all duration-300"
                  />
                </span>
                <span
                  className={cn(
                    "truncate text-[10.5px] tracking-tight transition-all duration-300",
                    active ? "font-semibold text-primary opacity-100" : "opacity-75",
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