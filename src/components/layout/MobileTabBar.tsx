import { Link, useRouterState } from "@tanstack/react-router";
import { Home, Store, Search, CalendarCheck, User } from "lucide-react";
import type { LucideIcon } from "lucide-react";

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
  const { isAuthenticated } = useAuth();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const tabs: Tab[] = [
    { to: "/", label: t("nav.home"), icon: Home },
    { to: "/vendors", label: t("nav.vendors"), icon: Store },
    { to: "/search", label: t("nav.search", { defaultValue: "Search" }), icon: Search },
    {
      to: isAuthenticated ? "/bookings" : "/login",
      label: t("nav.my_bookings"),
      icon: CalendarCheck,
    },
    {
      to: isAuthenticated ? "/profile" : "/login",
      label: isAuthenticated ? t("nav.profile") : t("nav.sign_in"),
      icon: User,
    },
  ];

  const isActive = (to: string) =>
    to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(to + "/");

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[430px] border-t border-border/60 bg-white/70 backdrop-blur-xl supports-[backdrop-filter]:bg-white/60 safe-bottom"
    >
      <ul className="flex items-stretch justify-around px-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = isActive(tab.to);
          return (
            <li key={tab.to} className="flex-1">
              <Link
                to={tab.to}
                className={cn(
                  "relative flex min-h-12 flex-col items-center justify-center gap-0.5 px-2 py-2 text-[10px] font-medium transition-all duration-200",
                  active ? "text-primary" : "text-muted-foreground hover:text-foreground",
                )}
                aria-current={active ? "page" : undefined}
              >
                {active && (
                  <span
                    aria-hidden
                    className="absolute -top-px left-1/2 h-0.5 w-8 -translate-x-1/2 rounded-full bg-gradient-brand"
                  />
                )}
                <Icon
                  className={cn(
                    "h-5 w-5 transition-transform duration-200",
                    active && "scale-110 text-primary",
                  )}
                  aria-hidden
                />
                <span className="truncate">{tab.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}