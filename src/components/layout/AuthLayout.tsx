import type { ReactNode } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { ShieldCheck, Heart, Star, ArrowLeft } from "lucide-react";

import { LanguageSwitcher } from "@/components/common/LanguageSwitcher";
import { useTranslate } from "@/hooks/useTranslate";
import silavLockup from "@/assets/silav-lockup.png";

export interface AuthLayoutProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  const { t } = useTranslate(["auth", "common"]);
  const router = useRouter();
  const goBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.history.back();
    } else {
      router.navigate({ to: "/" });
    }
  };

  return (
    <div className="relative grid min-h-dvh overflow-hidden bg-background text-foreground lg:grid-cols-[1.05fr_1fr]">
      {/* Branding panel */}
      <aside
        className="relative hidden overflow-hidden text-primary-foreground lg:flex lg:flex-col lg:justify-between lg:p-12"
      >
        {/* Layered gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary to-accent" />
        <div className="pointer-events-none absolute -end-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-white/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -start-32 h-[24rem] w-[24rem] rounded-full bg-accent/40 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-overlay [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:24px_24px]" />

        {/* Floating decorative chips */}
        <div className="pointer-events-none absolute end-16 top-32 hidden xl:flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-medium backdrop-blur-md ring-1 ring-white/20 animate-[float_6s_ease-in-out_infinite]">
          <Star className="h-3.5 w-3.5 fill-current" /> 4.9 vendor rating
        </div>
        <div className="pointer-events-none absolute start-16 bottom-40 hidden xl:flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-medium backdrop-blur-md ring-1 ring-white/20 animate-[float_7s_ease-in-out_infinite_reverse]">
          <Heart className="h-3.5 w-3.5 fill-current" /> 10k+ happy events
        </div>

        <Link to="/" className="relative z-10 inline-flex min-w-0 items-center text-lg font-semibold">
          <span className="inline-flex items-center rounded-xl bg-white/95 px-3 py-2 ring-1 ring-white/25 backdrop-blur-md">
            <img src={silavLockup} alt="Silav Weddings" dir="ltr" className="h-9 max-w-[160px] object-contain lg:h-10 lg:max-w-[200px]" />
          </span>
        </Link>

        <div className="relative z-10 space-y-6">
          <h2 className="text-5xl font-bold leading-[1.05] tracking-tight">
            {t("auth:branding.tagline")}
          </h2>
          <p className="max-w-md text-base/relaxed opacity-90">
            {t("auth:branding.subtitle")}
          </p>
          <div className="flex items-center gap-2 pt-2 text-xs opacity-80">
            <ShieldCheck className="h-4 w-4" />
            Secure sign-in · End-to-end encrypted
          </div>
        </div>

        <div className="relative z-10 text-xs opacity-70">© {new Date().getFullYear()} Silav Weddings</div>
      </aside>

      {/* Form panel */}
      <main className="relative flex min-h-dvh flex-col">
        {/* Mobile branded hero — mirrors the desktop branding panel */}
        <div className="relative overflow-hidden text-primary-foreground lg:hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary to-accent" />
          <div className="pointer-events-none absolute -end-24 -top-24 h-64 w-64 rounded-full bg-white/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -start-20 h-56 w-56 rounded-full bg-accent/40 blur-3xl" />
          <div className="pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-overlay [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:20px_20px]" />

          <div className="relative z-10 flex items-center justify-between gap-3 px-5 pt-5">
            <button
              type="button"
              onClick={goBack}
              aria-label="Go back"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15 text-primary-foreground ring-1 ring-white/30 backdrop-blur-md transition hover:bg-white/25 active:scale-95"
            >
              <ArrowLeft className="h-5 w-5 rtl:rotate-180" />
            </button>
            <Link
              to="/"
              aria-label="Silav Weddings — Home"
              className="inline-flex min-w-0 flex-1 items-center justify-center"
            >
              <span className="inline-flex items-center rounded-2xl bg-white px-4 py-2 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.35)] ring-1 ring-white/60">
                <img
                  src={silavLockup}
                  alt="Silav Weddings"
                  dir="ltr"
                  className="h-9 max-w-[160px] object-contain"
                />
              </span>
            </Link>
            <div className="shrink-0 [&_*]:!text-primary-foreground">
              <LanguageSwitcher />
            </div>
          </div>

          <div className="relative z-10 px-6 pb-10 pt-8 space-y-3">
            <h2 className="text-3xl font-bold leading-tight tracking-tight">
              {t("auth:branding.tagline")}
            </h2>
            <p className="max-w-sm text-sm/relaxed opacity-90">
              {t("auth:branding.subtitle")}
            </p>
            <div className="flex items-center gap-2 pt-1 text-xs opacity-80">
              <ShieldCheck className="h-4 w-4" />
              Secure sign-in · End-to-end encrypted
            </div>
          </div>
        </div>

        {/* Desktop header (language switcher only) */}
        <header className="relative z-10 hidden items-center justify-end px-6 py-5 lg:flex lg:px-10">
          <div>
            <LanguageSwitcher />
          </div>
        </header>

        <div className="relative z-10 -mt-8 flex flex-1 items-start justify-center px-4 pb-10 sm:px-6 lg:mt-0 lg:items-center lg:px-10">
          <div className="w-full max-w-md">
            <div className="rounded-3xl border border-border/60 bg-card/80 p-8 shadow-auth-panel backdrop-blur-xl sm:p-10">
              <div className="mb-7 space-y-2 text-center lg:text-start">
                <h1 className="bg-gradient-brand bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-4xl">
                  {title}
                </h1>
                {subtitle && (
                  <p className="text-sm text-muted-foreground">{subtitle}</p>
                )}
              </div>
              {children}
              {footer && (
                <div className="mt-6 text-center text-sm text-muted-foreground">{footer}</div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}