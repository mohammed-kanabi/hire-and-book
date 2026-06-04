import { Link, useRouterState } from "@tanstack/react-router";
import { Home, Store, CalendarCheck, MessageCircle, User } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { useTranslate } from "@/hooks/useTranslate";
import { cn } from "@/lib/utils";

interface Tab {
  to: string;
  label: string;
  icon: LucideIcon;
  authOnly?: boolean;
}

/**
 * App-like fixed bottom tab bar shown only on phones (below md).
 * Always visible — gives one-thumb access to the primary destinations.
 */
export function MobileTabBar() {
  const { t } = useTranslate("common");
  const { isAuthenticated } = useAuth();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const tabs: Tab[] = [
    { to: "/", label: t("nav.home"), icon: Home },
    { to: "/vendors", label: t("nav.vendors"), icon: Store },
    { to: "/bookings", label: t("nav.my_bookings"), icon: CalendarCheck, authOnly: true },
    { to: "/messages", label: t("nav.messages"), icon: MessageCircle, authOnly: true },
    {
      to: isAuthenticated ? "/profile" : "/login",
      label: isAuthenticated ? t("nav.profile") : t("nav.sign_in"),
      icon: User,
    },
  ].filter((tab) => !tab.authOnly || isAuthenticated);

  const isActive = (to: string) =>
    to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(to + "/");

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 safe-bottom md:hidden"
    >
      <ul className="mx-auto flex max-w-7xl items-stretch justify-around">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = isActive(tab.to);
          return (
            <li key={tab.to} className="flex-1">
              <Link
                to={tab.to}
                className={cn(
                  "flex min-h-11 flex-col items-center justify-center gap-0.5 px-2 py-1.5 text-[10px] font-medium",
                  active ? "text-primary" : "text-muted-foreground hover:text-foreground",
                )}
                aria-current={active ? "page" : undefined}
              >
                <Icon className={cn("h-5 w-5", active && "text-primary")} aria-hidden />
                <span className="truncate">{tab.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}