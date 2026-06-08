import { useEffect, useState } from "react";
import { Link, useRouter, useRouterState } from "@tanstack/react-router";
import { Moon, Sun, ArrowLeft, ShieldCheck } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

import { LanguageSwitcher } from "@/components/common/LanguageSwitcher";
import { NotificationBell } from "@/components/common/NotificationBell";
import silavLockup from "@/assets/silav-lockup.png";

// Home is the only page that hides the back button.
const NO_BACK_PATHS = new Set<string>(["/"]);

// Pages that hide the full AppBar and show only a floating back button.
const MINIMAL_BAR_PREFIXES = ["/vendors/", "/bookings/", "/reviews/"];

function useTheme() {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const stored = (localStorage.getItem("theme") as "light" | "dark" | null);
    const initial =
      stored ??
      (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    setTheme(initial);
    document.documentElement.classList.toggle("dark", initial === "dark");
  }, []);

  const toggle = () => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      document.documentElement.classList.toggle("dark", next === "dark");
      localStorage.setItem("theme", next);
      return next;
    });
  };

  return { theme, toggle };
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
  const { theme, toggle } = useTheme();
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
        <button
          type="button"
          onClick={toggle}
          aria-label="Toggle theme"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {theme === "dark" ? <Sun className="h-[1.15rem] w-[1.15rem]" /> : <Moon className="h-[1.15rem] w-[1.15rem]" />}
        </button>
        <NotificationBell />
      </div>
    </header>
  );
}