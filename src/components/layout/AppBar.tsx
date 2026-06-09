import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Moon, Sun, Monitor, ShieldCheck } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

import { LanguageSwitcher } from "@/components/common/LanguageSwitcher";
import { NotificationBell } from "@/components/common/NotificationBell";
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


function AdminLink() {
  const { isAdmin } = useAuth();
  if (!isAdmin) return null;
  return (
    <Link
      to="/admin"
      aria-label="Admin dashboard"
      className="inline-flex h-10 w-10 items-center justify-center rounded-full text-primary transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <ShieldCheck className="h-5 w-5" />
    </Link>
  );
}

export function AppBar() {
  const { mode, setTheme } = useTheme();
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
    <header dir="ltr" className="sticky top-0 z-30 flex items-center justify-between gap-2 rounded-b-3xl border-b border-border bg-background/80 px-4 py-4 sm:py-5 md:py-6 shadow-sm backdrop-blur-md">
        <div className="flex min-w-0 items-center gap-2">
          <Link
            to="/"
            className="inline-flex min-w-0 items-center gap-2 rounded-full font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            aria-label="Silav Weddings — home"
          >
            <img
              src={logoSrc}
              alt={siteName}
              dir="ltr"
              className="h-14 max-w-[180px] object-contain sm:h-16 sm:max-w-[220px] md:h-20 md:max-w-[300px]"
            />
          </Link>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <LanguageSwitcher />
          <AdminLink />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="Theme"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setTheme("light")}>
                <Sun className="me-2 h-4 w-4" /> Light
                {mode === "light" && <span className="ms-auto text-xs text-muted-foreground">✓</span>}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTheme("dark")}>
                <Moon className="me-2 h-4 w-4" /> Dark
                {mode === "dark" && <span className="ms-auto text-xs text-muted-foreground">✓</span>}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTheme("system")}>
                <Monitor className="me-2 h-4 w-4" /> System
                {mode === "system" && <span className="ms-auto text-xs text-muted-foreground">✓</span>}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <NotificationBell />
        </div>
    </header>
  );
}