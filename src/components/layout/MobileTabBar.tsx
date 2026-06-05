import { Link, useRouterState } from "@tanstack/react-router";
import { HouseLine, Storefront, MagnifyingGlass, CalendarCheck, UserCircle } from "@phosphor-icons/react";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import type { LucideIcon } from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { useTranslate } from "@/hooks/useTranslate";
import { cn } from "@/lib/utils";

interface Tab {
  to: string;
  label: string;
  icon: PhosphorIcon;
}

/** Native-app-style fixed bottom navigation. Always visible. */
export function MobileTabBar() {
  const { t } = useTranslate("common");
  const { isAuthenticated } = useAuth();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const tabs: Tab[] = [
    { to: "/", label: t("nav.home"), icon: HouseLine },
    { to: "/vendors", label: t("nav.vendors"), icon: Storefront },
    { to: "/search", label: t("nav.search", { defaultValue: "Search" }), icon: MagnifyingGlass },
    {
      to: isAuthenticated ? "/bookings" : "/login",
      label: t("nav.my_bookings"),
      icon: CalendarCheck,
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
      className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[430px] safe-bottom px-3 pb-2 pt-1"
    >
      <ul className="flex items-stretch justify-around rounded-2xl border border-border/50 bg-white/80 px-1.5 py-1.5 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.18)] backdrop-blur-2xl supports-[backdrop-filter]:bg-white/60">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = isActive(tab.to);
          return (
            <li key={tab.to} className="flex-1">
              <Link
                to={tab.to}
                className={cn(
                  "group relative flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-[10px] font-medium transition-all duration-300 ease-out",
                  active
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground active:scale-95",
                )}
                aria-current={active ? "page" : undefined}
              >
                <span
                  aria-hidden
                  className={cn(
                    "relative flex h-9 w-9 items-center justify-center rounded-full transition-all duration-300",
                    active
                      ? "bg-gradient-brand text-white shadow-[0_6px_16px_-4px_hsl(var(--primary)/0.45)]"
                      : "bg-transparent group-hover:bg-accent/60",
                  )}
                >
                  <Icon
                    size={20}
                    weight={active ? "fill" : "regular"}
                    className="transition-transform duration-300"
                  />
                </span>
                <span
                  className={cn(
                    "truncate transition-all duration-300",
                    active ? "font-semibold opacity-100" : "opacity-80",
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