import { useEffect, useRef, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X, User, LogOut, ChevronDown, ShieldCheck } from "lucide-react";

import { LanguageSwitcher } from "@/components/common/LanguageSwitcher";
import { Avatar } from "@/components/common/Avatar";
import { NotificationBell } from "@/components/common/NotificationBell";
import { InstallButton } from "@/components/common/InstallButton";
import { useAuth } from "@/hooks/useAuth";
import { useTranslate } from "@/hooks/useTranslate";
import { cn } from "@/lib/utils";
import silavLockup from "@/assets/silav-lockup.png";
import { useSiteSettings } from "@/context/SiteSettingsContext";

interface NavLink {
  to: string;
  label: string;
  authOnly?: boolean;
}

export function Navbar() {
  const { t } = useTranslate("common");
  const { isAuthenticated, isAdmin, signOut, profile, user } = useAuth();
  const { website } = useSiteSettings();
  const logoSrc = website.logo_url || silavLockup;
  const siteName = website.site_name || "Silav Weddings";
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  // Hide on scroll down, show on scroll up. Always visible at top / when mobile menu open.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const onScroll = () => {
      const y = window.scrollY;
      if (mobileOpen || y < 8) {
        setHidden(false);
      } else if (y > lastY.current + 4) {
        setHidden(true);
      } else if (y < lastY.current - 4) {
        setHidden(false);
      }
      lastY.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [mobileOpen]);

  const scrollTopIfSame = (to: string) => () => {
    setMobileOpen(false);
    if (pathname === to && typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const links: NavLink[] = [
    { to: "/", label: t("nav.home") },
    { to: "/vendors", label: t("nav.vendors") },
    { to: "/bookings", label: t("nav.my_bookings"), authOnly: true },
    { to: "/messages", label: t("nav.messages"), authOnly: true },
    { to: "/about", label: t("nav.about") },
    { to: "/contact", label: t("nav.contact") },
  ];

  const visible = links.filter((l) => !l.authOnly || isAuthenticated);
  const displayName =
    [profile?.first_name, profile?.last_name].filter(Boolean).join(" ") ||
    user?.email ||
    "";

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-30 border-b border-border bg-background/95 backdrop-blur transition-transform duration-300 supports-[backdrop-filter]:bg-background/80",
        hidden && !mobileOpen ? "-translate-y-full" : "translate-y-0",
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4">
        <div className="flex items-center gap-6">
        <Link
          to="/"
          className="flex min-w-0 items-center gap-2"
          onClick={scrollTopIfSame("/")}
          aria-label="Silav Weddings — home"
        >
          <img
            src={logoSrc}
            alt={siteName}
            dir="ltr"
            className="h-12 max-w-[170px] object-contain sm:h-16 sm:max-w-[260px] md:h-20 md:max-w-[320px]"
          />
        </Link>
          <nav className="hidden items-center gap-1 md:flex">
            {visible.map((l) => {
              const active = pathname === l.to || (l.to !== "/" && pathname.startsWith(l.to));
              return (
                <Link
                  key={l.to}
                  to={l.to}
                  onClick={scrollTopIfSame(l.to)}
                  className={cn(
                    "relative rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "text-primary after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-accent/60",
                  )}
                >
                  {l.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden md:block"><InstallButton /></div>
          <div className="hidden md:block"><LanguageSwitcher /></div>
          {isAuthenticated && (
            <div className="hidden md:block"><NotificationBell /></div>
          )}
          {isAuthenticated ? (
            <div className="relative hidden md:block">
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-background p-1 ps-1 pe-3 text-sm hover:bg-accent"
              >
                <Avatar name={displayName} src={profile?.avatar_url ?? null} size="sm" />
                <span className="max-w-[140px] truncate">{displayName}</span>
                <ChevronDown className="h-4 w-4 text-muted-foreground" aria-hidden />
              </button>
              {menuOpen && (
                <div
                  role="menu"
                  className="absolute end-0 mt-2 w-56 overflow-hidden rounded-lg border border-border bg-popover shadow-lg"
                  onMouseLeave={() => setMenuOpen(false)}
                >
                  <Link
                    to="/dashboard"
                    role="menuitem"
                    className="block px-4 py-2 text-sm hover:bg-accent"
                    onClick={() => setMenuOpen(false)}
                  >
                    {t("nav.dashboard")}
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      role="menuitem"
                      className="flex items-center gap-2 px-4 py-2 text-sm text-primary hover:bg-accent"
                      onClick={() => setMenuOpen(false)}
                    >
                      <ShieldCheck className="h-4 w-4" /> {t("pages.admin_dashboard")}
                    </Link>
                  )}
                  <Link
                    to="/profile"
                    role="menuitem"
                    className="block px-4 py-2 text-sm hover:bg-accent"
                    onClick={() => setMenuOpen(false)}
                  >
                    {t("nav.profile")}
                  </Link>
                  <Link
                    to="/settings"
                    role="menuitem"
                    className="block px-4 py-2 text-sm hover:bg-accent"
                    onClick={() => setMenuOpen(false)}
                  >
                    {t("nav.settings")}
                  </Link>
                  <button
                    role="menuitem"
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      void signOut();
                    }}
                    className="flex w-full items-center gap-2 border-t border-border px-4 py-2 text-start text-sm text-destructive hover:bg-accent"
                  >
                    <LogOut className="h-4 w-4" aria-hidden />
                    {t("nav.sign_out")}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Link
                to="/login"
                className="rounded-md px-3 py-2 text-sm font-medium text-foreground hover:bg-accent"
              >
                {t("nav.sign_in")}
              </Link>
              <Link
                to="/register"
                className="rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                {t("nav.sign_up")}
              </Link>
            </div>
          )}
          <button
            type="button"
            aria-label={t("nav.menu")}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-foreground hover:bg-accent md:hidden"
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-border bg-card md:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col p-2">
            {visible.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setMobileOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-medium text-foreground hover:bg-accent"
              >
                {l.label}
              </Link>
            ))}
            <div className="my-2 border-t border-border" />
            <div className="px-3 py-2"><InstallButton block /></div>
            <div className="px-3 py-2"><LanguageSwitcher /></div>
            {isAuthenticated ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-md px-3 py-2 text-sm font-medium hover:bg-accent"
                >
                  {t("nav.dashboard")}
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-primary hover:bg-accent"
                  >
                    <ShieldCheck className="h-4 w-4" /> {t("pages.admin_dashboard")}
                  </Link>
                )}
                <Link
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-md px-3 py-2 text-sm font-medium hover:bg-accent"
                >
                  <User className="me-2 inline h-4 w-4" /> {t("nav.profile")}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    void signOut();
                  }}
                  className="rounded-md px-3 py-2 text-start text-sm font-medium text-destructive hover:bg-accent"
                >
                  <LogOut className="me-2 inline h-4 w-4" /> {t("nav.sign_out")}
                </button>
              </>
            ) : (
              <div className="flex gap-2 p-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-md border border-border px-3 py-2 text-center text-sm font-medium"
                >
                  {t("nav.sign_in")}
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-md bg-primary px-3 py-2 text-center text-sm font-medium text-primary-foreground"
                >
                  {t("nav.sign_up")}
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
