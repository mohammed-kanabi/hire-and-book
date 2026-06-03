import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";

import { LanguageSwitcher } from "@/components/common/LanguageSwitcher";
import { useTranslate } from "@/hooks/useTranslate";

export interface AuthLayoutProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  const { t } = useTranslate(["auth", "common"]);

  return (
    <div className="grid min-h-screen bg-background text-foreground lg:grid-cols-2">
      {/* Branding panel */}
      <aside
        className="relative hidden overflow-hidden bg-gradient-to-br from-primary via-primary to-accent text-primary-foreground lg:flex lg:flex-col lg:justify-between lg:p-12"
        aria-hidden="true"
      >
        <Link to="/" className="inline-flex items-center gap-2 text-lg font-semibold">
          <Sparkles className="h-6 w-6" />
          Evently
        </Link>
        <div className="relative z-10 space-y-4">
          <h2 className="text-4xl font-bold leading-tight">
            {t("auth:branding.tagline")}
          </h2>
          <p className="max-w-md text-base opacity-90">
            {t("auth:branding.subtitle")}
          </p>
        </div>
        <div className="text-xs opacity-70">© {new Date().getFullYear()} Evently</div>
        <div className="pointer-events-none absolute -end-32 -top-32 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -start-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
      </aside>

      {/* Form panel */}
      <main className="flex min-h-screen flex-col">
        <header className="flex items-center justify-between px-6 py-4 lg:px-10">
          <Link to="/" className="inline-flex items-center gap-2 text-base font-semibold lg:hidden">
            <Sparkles className="h-5 w-5 text-primary" />
            Evently
          </Link>
          <div className="ms-auto">
            <LanguageSwitcher />
          </div>
        </header>
        <div className="flex flex-1 items-center justify-center px-6 pb-10 lg:px-10">
          <div className="w-full max-w-md space-y-6">
            <div className="space-y-2 text-center lg:text-start">
              <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
              {subtitle && (
                <p className="text-sm text-muted-foreground">{subtitle}</p>
              )}
            </div>
            {children}
            {footer && (
              <div className="text-center text-sm text-muted-foreground">{footer}</div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}