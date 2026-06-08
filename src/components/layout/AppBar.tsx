import { useEffect, useState } from "react";
import { Link, useRouter, useRouterState } from "@tanstack/react-router";
import { Moon, Sun, Monitor, ArrowLeft, ShieldCheck } from "lucide-react";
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

// Home is the only page that hides the back button.
const NO_BACK_PATHS = new Set<string>(["/"]);

// Pages that hide the full AppBar and show only a floating back button.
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
  const router = useRouter();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const normalized = pathname.replace(/\/$/, "") || "/";
  const showBack = !NO_BACK_PATHS.has(normalized) && !normalized.startsWith("/admin");
  const minimal = MINIMAL_BAR_PREFIXES.some(
    (p) => pathname.startsWith(p) && pathname !== p.replace(/\/$/, ""),
  );

  const goBack = () => {
    if (window.history.length > 1) router.history.back();
    else router.navigate({ to: "/" });
  };

  // Minimal floating back button for detail pages (no full app bar)
  if (minimal) {
    return (
      <div className="pointer-events-none sticky top-3 z-30 flex justify-start px-3">
        <button
          type="button"
          onClick={goBack}
          aria-label="Go back"
          className="pointer-events-auto inline-flex h-10 w-10 items-center justify-center rounded-full bg-background/80 text-foreground shadow-md backdrop-blur-md transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="h-5 w-5 rtl:rotate-180" />
        </button>
      </div>
    );
  }

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-border bg-background/80 px-4 py-3 backdrop-blur-md">
      <div className="flex min-w-0 items-center gap-2">
        {showBack && (
          <button
            type="button"
            onClick={goBack}
            aria-label="Go back"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeft className="h-5 w-5 rtl:rotate-180" />
          </button>
        )}
        <Link
          to="/"
          className="inline-flex min-w-0 items-center gap-2 rounded-md font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          aria-label="Silav Weddings — home"
        >
          <img
            src={silavLockup}
            alt="Silav Weddings"
            dir="ltr"
            className="h-12 max-w-[180px] object-contain sm:h-14 sm:max-w-[240px] md:h-16 md:max-w-[280px]"
          />
        </Link>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <LanguageSwitcher />
        <AdminLink />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Theme"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
              <Sun className="mr-2 h-4 w-4" /> Light
              {mode === "light" && <span className="ml-auto text-xs text-muted-foreground">✓</span>}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme("dark")}>
              <Moon className="mr-2 h-4 w-4" /> Dark
              {mode === "dark" && <span className="ml-auto text-xs text-muted-foreground">✓</span>}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme("system")}>
              <Monitor className="mr-2 h-4 w-4" /> System
              {mode === "system" && <span className="ml-auto text-xs text-muted-foreground">✓</span>}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <NotificationBell />
      </div>
    </header>
  );
}