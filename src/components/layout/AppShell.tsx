import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

import { LanguageSwitcher } from "@/components/common/LanguageSwitcher";
import { useAuth } from "@/hooks/useAuth";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation();
  const { isAuthenticated, isAdmin, signOut, profile } = useAuth();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="text-lg font-semibold text-primary">
            {t("app.name")}
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link to="/" className="text-muted-foreground hover:text-foreground">
              {t("nav.home")}
            </Link>
            {isAuthenticated && (
              <Link
                to="/dashboard"
                className="text-muted-foreground hover:text-foreground"
              >
                {t("nav.dashboard")}
              </Link>
            )}
            {isAdmin && (
              <Link
                to="/admin"
                className="text-muted-foreground hover:text-foreground"
              >
                {t("nav.admin")}
              </Link>
            )}
          </nav>
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            {isAuthenticated ? (
              <>
                <span className="hidden text-sm text-muted-foreground sm:inline">
                  {profile?.first_name ?? profile?.email}
                </span>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium hover:bg-accent"
                >
                  {t("nav.sign_out")}
                </button>
              </>
            ) : (
              <Link
                to="/auth"
                className="rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:opacity-90"
              >
                {t("nav.sign_in")}
              </Link>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}