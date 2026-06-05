import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Sparkles, ShieldCheck, Heart, Star } from "lucide-react";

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
    <div className="relative grid min-h-screen overflow-hidden bg-background text-foreground lg:grid-cols-[1.05fr_1fr]">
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

        <Link to="/" className="relative z-10 inline-flex items-center gap-2 text-lg font-semibold">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/15 ring-1 ring-white/25 backdrop-blur-md">
            <Sparkles className="h-5 w-5" />
          </span>
          Evently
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

        <div className="relative z-10 text-xs opacity-70">© {new Date().getFullYear()} Evently</div>
      </aside>

      {/* Form panel */}
      <main className="relative flex min-h-screen flex-col">
        {/* subtle decorative blobs for the form side */}
        <div className="pointer-events-none absolute -top-24 end-0 h-72 w-72 rounded-full bg-primary/10 blur-3xl lg:hidden" />
        <div className="pointer-events-none absolute -bottom-24 start-0 h-72 w-72 rounded-full bg-accent/15 blur-3xl lg:hidden" />

        <header className="relative z-10 flex items-center justify-between px-6 py-5 lg:px-10">
          <Link to="/" className="inline-flex items-center gap-2 text-base font-semibold lg:hidden">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-brand text-white shadow-sm">
              <Sparkles className="h-4 w-4" />
            </span>
            Evently
          </Link>
          <div className="ms-auto">
            <LanguageSwitcher />
          </div>
        </header>

        <div className="relative z-10 flex flex-1 items-center justify-center px-6 pb-10 lg:px-10">
          <div className="w-full max-w-md">
            <div className="rounded-3xl border border-border/60 bg-card/80 p-8 shadow-[0_24px_60px_-24px_rgba(80,20,80,0.25)] backdrop-blur-xl sm:p-10">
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