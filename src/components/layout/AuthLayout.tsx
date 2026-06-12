import type { ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowLeft, BadgeCheck, Lock, ShieldCheck } from "lucide-react";

import { LanguageSwitcher } from "@/components/common/LanguageSwitcher";
import { useTranslate } from "@/hooks/useTranslate";
import { cn } from "@/lib/utils";
import silavLockup from "@/assets/silav-lockup.png";

export interface AuthLayoutProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  const { t } = useTranslate(["auth", "common"]);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const isLogin = pathname.startsWith("/login");
  const isRegister = pathname.startsWith("/register");
  const showSwitcher = isLogin || isRegister;

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-background text-foreground">
      {/* ===== Full-bleed aurora background ===== */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-44 left-1/2 h-[34rem] w-[46rem] -translate-x-1/2 rounded-full bg-primary/20 blur-[110px] animate-[orb-drift_12s_ease-in-out_infinite]" />
        <div className="absolute -bottom-48 -start-36 h-[30rem] w-[30rem] rounded-full bg-amber-400/15 blur-[100px] animate-[orb-drift_14s_ease-in-out_infinite_reverse]" />
        <div className="absolute -end-36 top-1/3 h-[26rem] w-[26rem] rounded-full bg-fuchsia-400/15 blur-[100px] animate-[orb-drift_10s_ease-in-out_infinite]" />
        <div className="absolute inset-0 opacity-[0.35] [background-image:radial-gradient(color-mix(in_oklch,var(--foreground)_8%,transparent)_1px,transparent_1px)] [background-size:26px_26px]" />
      </div>

      {/* ===== Top bar: back · logo · language ===== */}
      <header className="relative z-10 flex items-center justify-between px-4 pt-[max(env(safe-area-inset-top),0.75rem)] sm:px-8">
        <Link
          to="/"
          aria-label="Go to home page"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border/70 bg-card/70 shadow-sm backdrop-blur-md transition hover:bg-muted active:scale-95 rtl:rotate-180"
        >
          <ArrowLeft className="h-4.5 w-4.5" />
        </Link>
        <Link to="/" className="transition hover:opacity-80">
          <img
            src={silavLockup}
            alt="Silav Weddings"
            dir="ltr"
            className="h-9 max-w-[160px] object-contain sm:h-10 sm:max-w-[190px]"
          />
        </Link>
        <LanguageSwitcher />
      </header>

      {/* ===== Centered content ===== */}
      <main className="relative z-10 flex flex-1 items-start justify-center px-4 pb-[max(env(safe-area-inset-bottom),1.25rem)] pt-4 sm:px-6 sm:pt-6 lg:items-center lg:pb-6 lg:pt-2">
        <div className="w-full max-w-[26.5rem]">
          {/* Sign in / Sign up pill switcher */}
          {showSwitcher && (
            <div className="mx-auto mb-4 flex max-w-xs rounded-full border border-border/70 bg-muted/50 p-1 shadow-sm backdrop-blur-md animate-[fade-up_0.5s_ease-out_both]">
              <Link
                to="/login"
                className={cn(
                  "flex-1 rounded-full py-2 text-center text-sm font-semibold transition-all duration-300",
                  isLogin
                    ? "bg-gradient-brand text-primary-foreground shadow-md"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {t("auth:sign_in")}
              </Link>
              <Link
                to="/register"
                className={cn(
                  "flex-1 rounded-full py-2 text-center text-sm font-semibold transition-all duration-300",
                  isRegister
                    ? "bg-gradient-brand text-primary-foreground shadow-md"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {t("auth:sign_up")}
              </Link>
            </div>
          )}

          {/* Form card */}
          <div className="rounded-[2.25rem] border border-border/70 bg-card p-5 shadow-auth-panel animate-[fade-up_0.5s_ease-out_100ms_both] sm:p-7">
            <div className="mb-5 text-center">
              <span aria-hidden className="mx-auto mb-4 block h-1 w-12 rounded-full bg-gradient-brand" />
              <h1 className="text-2xl font-bold leading-tight tracking-tight sm:text-[1.75rem]">
                {title}
              </h1>
              {subtitle && (
                <p className="mx-auto mt-1.5 max-w-[19rem] text-sm text-muted-foreground">
                  {subtitle}
                </p>
              )}
            </div>

            {children}

            {footer && (
              <div className="mt-7 border-t border-border/60 pt-5 text-center text-sm text-muted-foreground">
                {footer}
              </div>
            )}
          </div>

          {/* Trust strip */}
          <div className="mt-4 flex items-center justify-center gap-5 text-[11px] font-medium text-muted-foreground animate-[fade-up_0.5s_ease-out_200ms_both] lg:[@media(max-height:800px)]:hidden">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-primary" /> SSL secured
            </span>
            <span className="h-3 w-px bg-border" aria-hidden />
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-primary" /> Encrypted
            </span>
            <span className="h-3 w-px bg-border" aria-hidden />
            <span className="inline-flex items-center gap-1.5">
              <BadgeCheck className="h-3.5 w-3.5 text-primary" /> Free to join
            </span>
          </div>
        </div>
      </main>
    </div>
  );
}
