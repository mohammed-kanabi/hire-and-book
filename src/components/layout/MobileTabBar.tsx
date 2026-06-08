import { Link, useRouterState } from "@tanstack/react-router";
import { House, Store, Search, CalendarHeart, CircleUserRound, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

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
    { to: "/", label: t("nav.home"), icon: House },
    { to: "/vendors", label: t("nav.vendors"), icon: Store },
    { to: "/search", label: t("nav.search", { defaultValue: "Search" }), icon: Search },
    {
      to: isAuthenticated ? "/bookings" : "/login",
      label: t("nav.my_bookings"),
      icon: CalendarHeart,
    },
    {
      to: isAuthenticated ? "/profile" : "/login",
      label: isAuthenticated ? t("nav.profile") : t("nav.sign_in"),
      icon: CircleUserRound,
    },
  ].filter((tab, idx, arr) => arr.findIndex((t) => t.to === tab.to) === idx);

  const isActive = (to: string) =>
    to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(to + "/");

  // Track which tab was just clicked, to fire a one-shot tap animation.
  const [tappedKey, setTappedKey] = useState<string | null>(null);
  const tapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (tapTimer.current) clearTimeout(tapTimer.current); }, []);

  const handleTap = (key: string) => {
    setTappedKey(key);
    if (tapTimer.current) clearTimeout(tapTimer.current);
    tapTimer.current = setTimeout(() => setTappedKey(null), 600);
  };

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[420px] safe-bottom px-3 pb-3 pt-1"
    >
      <ul
        className="relative flex items-stretch justify-between rounded-[28px] bg-white px-2 py-2 shadow-[0_18px_40px_-12px_rgba(15,23,42,0.18)] ring-1 ring-slate-200/80"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = isActive(tab.to);
          const tapped = tappedKey === tab.to;
          return (
            <li key={tab.to} className="relative flex-1">
              <Link
                to={tab.to}
                onClick={() => handleTap(tab.to)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative flex flex-col items-center justify-center gap-1 rounded-2xl px-1 pt-2 pb-2 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                  active ? "text-primary" : "text-slate-400 hover:text-slate-600",
                )}
              >
                {/* Soft radial glow behind active icon */}
                <span
                  aria-hidden
                  className={cn(
                    "pointer-events-none absolute left-1/2 top-1 h-10 w-10 -translate-x-1/2 rounded-full bg-primary/20 blur-xl transition-opacity duration-300",
                    active ? "opacity-100" : "opacity-0",
                  )}
                />
                <span
                  aria-hidden
                  className={cn(
                    "relative flex h-6 w-6 items-center justify-center transition-transform duration-300 ease-out",
                    active && "animate-[tabFloat_2.4s_ease-in-out_infinite]",
                    tapped && "!animate-[tabPop_0.5s_cubic-bezier(0.34,1.56,0.64,1)]",
                  )}
                >
                  <Icon
                    className="h-[22px] w-[22px]"
                    strokeWidth={active ? 2.5 : 1.75}
                    fill={active ? "currentColor" : "none"}
                  />
                </span>
                <span
                  className={cn(
                    "text-[11px] leading-none tracking-tight transition-all duration-200",
                    active ? "font-bold text-primary" : "font-medium",
                  )}
                >
                  {tab.label}
                </span>
                {/* Active underline accent */}
                <span
                  aria-hidden
                  className={cn(
                    "absolute -bottom-0.5 left-1/2 h-[3px] -translate-x-1/2 rounded-full bg-primary shadow-[0_0_12px_2px_hsl(var(--primary)/0.55)] transition-all duration-300 ease-out",
                    active ? "w-10 opacity-100" : "w-0 opacity-0",
                  )}
                />
              </Link>
            </li>
          );
        })}

      </ul>
      <style>{`
        @keyframes tabPop {
          0% { transform: scale(1); }
          35% { transform: scale(0.78) rotate(-6deg); }
          70% { transform: scale(1.25) rotate(4deg); }
          100% { transform: scale(1) rotate(0); }
        }
        @keyframes tabFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-2px); }
        }
      `}</style>

    </nav>
  );
}
