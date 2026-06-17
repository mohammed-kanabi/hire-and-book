import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Check, Moon, Search, Sun, Monitor, ShieldCheck } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useRealtimeNotifications } from "@/hooks/useRealtimeNotifications";
import { useTranslate } from "@/hooks/useTranslate";

import { LanguageSwitcher } from "@/components/common/LanguageSwitcher";
import { NotificationBell } from "@/components/common/NotificationBell";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import silavLockup from "@/assets/silav-lockup.png";
import { useSiteSettings } from "@/context/SiteSettingsContext";

// Pages that hide the full AppBar (detail views).
const MINIMAL_BAR_PREFIXES = ["/vendors/", "/bookings/", "/reviews/"];

type ThemeMode = "light" | "dark" | "system";

function applyDarkClass(isDark: boolean) {
  document.documentElement.classList.toggle("dark", isDark);
}

const THEME_COLOR_LIGHT = "#FAFAFA";
const THEME_COLOR_DARK = "#0F0C15";

function updateThemeColor(isDark: boolean) {
  const meta = document.querySelector('meta[name="theme-color"]') as HTMLMetaElement | null;
  if (meta) {
    meta.setAttribute("content", isDark ? THEME_COLOR_DARK : THEME_COLOR_LIGHT);
  }
}

function useTheme() {
  const [mode, setMode] = useState<ThemeMode>("system");

  useEffect(() => {
    const stored = localStorage.getItem("theme") as ThemeMode | null;
    const initial: ThemeMode = stored ?? "system";
    setMode(initial);
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const isDark = initial === "dark" || (initial === "system" && mql.matches);
    applyDarkClass(isDark);
    updateThemeColor(isDark);
  }, []);

  // React to OS theme changes while in "system" mode.
  useEffect(() => {
    if (mode !== "system") return;
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => {
      applyDarkClass(e.matches);
      updateThemeColor(e.matches);
    };
    if (typeof mql.addEventListener === "function") {
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    } else {
      // Legacy Safari (<14)
      mql.addListener(onChange as any);
      return () => mql.removeListener(onChange as any);
    }
  }, [mode]);

  const setTheme = (next: ThemeMode) => {
    localStorage.setItem("theme", next);
    setMode(next);
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const isDark = next === "dark" || (next === "system" && mql.matches);
    applyDarkClass(isDark);
    updateThemeColor(isDark);
  };

  return { mode, setTheme };
}


/** Hide the bar while scrolling down, reveal it on the first scroll up. */
function useHideOnScroll() {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        const delta = y - lastY;
        if (y < 64) {
          setHidden(false);
        } else if (delta > 8) {
          setHidden(true);
        } else if (delta < -8) {
          setHidden(false);
        }
        lastY = y;
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return hidden;
}

function AdminLink() {
  const { t } = useTranslate("common");
  const { isAdmin } = useAuth();
  if (!isAdmin) return null;
  return (
    <Link
      to="/admin"
      aria-label={t("pages.admin_dashboard")}
      className="inline-flex h-10 w-10 items-center justify-center rounded-full text-primary transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <ShieldCheck className="h-5 w-5" />
    </Link>
  );
}

export function AppBar() {
  const { t } = useTranslate("common");
  const { mode, setTheme } = useTheme();
  const hidden = useHideOnScroll();
  useRealtimeNotifications();
  const { website } = useSiteSettings();
  const logoSrc = website.logo_url || silavLockup;
  const siteName = website.site_name || "Silav Weddings";
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const minimal = MINIMAL_BAR_PREFIXES.some(
    (p) => pathname.startsWith(p) && pathname !== p.replace(/\/$/, ""),
  );

  // Minimal pages: render no app bar at all (back button removed)
  if (minimal) {
    return null;
  }

  return (
    <header
      dir="ltr"
      className={cn(
        "sticky top-0 z-30 px-3 pb-2 pt-[max(env(safe-area-inset-top),0.5rem)] transition-transform duration-300 ease-out",
        hidden && "-translate-y-[130%]",
      )}
    >
      {/* Scrim so content scrolling behind the floating bar fades out cleanly */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[calc(100%+0.75rem)] bg-gradient-to-b from-background via-background/85 to-transparent"
      />
      <div className="relative flex items-center justify-between gap-2 rounded-full border border-border/60 bg-card/85 py-1.5 pe-2 ps-3 shadow-[0_14px_36px_-18px_rgba(15,23,42,0.35)] backdrop-blur-xl">
        <Link
          to="/"
          className="inline-flex min-w-0 items-center rounded-full transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Silav Weddings — home"
        >
          <img
            src={logoSrc}
            alt={siteName}
            dir="ltr"
            className="h-9 max-w-[140px] object-contain sm:h-10 sm:max-w-[170px]"
          />
        </Link>

        <div className="flex items-center gap-0.5">
          <Link
            to="/search"
            aria-label={t("search_page.title")}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Search className="h-[1.15rem] w-[1.15rem]" />
          </Link>
          <LanguageSwitcher />
          <AdminLink />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="Theme"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {mode === "system" ? (
                  <Monitor className="h-[1.15rem] w-[1.15rem]" />
                ) : mode === "dark" ? (
                  <Moon className="h-[1.15rem] w-[1.15rem]" />
                ) : (
                  <Sun className="h-[1.15rem] w-[1.15rem]" />
                )}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-[10rem] rounded-xl p-1.5">
              {(
                [
                  { value: "light", icon: Sun, label: t("theme.light") },
                  { value: "dark", icon: Moon, label: t("theme.dark") },
                  { value: "system", icon: Monitor, label: t("theme.system") },
                ] as const
              ).map(({ value, icon: Icon, label }) => (
                <DropdownMenuItem
                  key={value}
                  onClick={() => setTheme(value)}
                  className="cursor-pointer rounded-lg"
                >
                  <Icon className="me-2 h-4 w-4" /> {label}
                  {mode === value && <Check className="ms-auto h-4 w-4 text-primary" />}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <NotificationBell />
        </div>
      </div>
    </header>
  );
}
