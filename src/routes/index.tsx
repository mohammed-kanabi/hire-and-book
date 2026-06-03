import { createFileRoute, Link } from "@tanstack/react-router";
import { Search, CalendarCheck, ShieldCheck } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { useTranslate } from "@/hooks/useTranslate";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Evently — Vendor marketplace & bookings" },
      { name: "description", content: "Browse trusted vendors and book in minutes." },
      { property: "og:title", content: "Evently — Vendor marketplace & bookings" },
      { property: "og:description", content: "Browse trusted vendors and book in minutes." },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { t } = useTranslate("common");
  return (
    <AppShell>
      <section className="relative overflow-hidden py-16 lg:py-24">
        {/* Floating decorative blobs */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -start-24 h-72 w-72 rounded-full bg-gradient-brand opacity-20 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-32 -end-24 h-80 w-80 rounded-full bg-gradient-brand-soft opacity-70 blur-3xl"
        />
        <div className="pointer-events-none absolute end-10 top-12 hidden text-4xl opacity-60 sm:block" aria-hidden>🎉</div>
        <div className="pointer-events-none absolute start-1/2 top-24 hidden text-3xl opacity-50 lg:block" aria-hidden>✨</div>

        <div className="relative max-w-3xl">
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            {t("hero.welcome_to") ?? "Welcome to"}{" "}
            <span className="text-gradient-brand">Evently</span>
          </h1>
          <p className="mt-4 text-lg text-slate-500 sm:text-xl">
            {t("tagline_full")}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/vendors"
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-brand px-5 py-3 text-sm font-semibold text-white shadow-card transition-all hover:-translate-y-px hover:shadow-card-hover"
            >
              <Search className="h-4 w-4" /> {t("nav.vendors")}
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-lg border border-primary px-5 py-3 text-sm font-semibold text-primary transition-colors hover:bg-primary/10"
            >
              {t("nav.sign_up")}
            </Link>
          </div>
        </div>

        <div className="relative mt-16 grid gap-6 sm:grid-cols-3">
          {[
            { i: Search, t: t("links.vendors") },
            { i: CalendarCheck, t: t("nav.my_bookings") },
            { i: ShieldCheck, t: t("pages.vendor_verification") },
          ].map(({ i: Icon, t: title }) => (
            <div
              key={title}
              className="group rounded-xl border border-slate-200 bg-white p-6 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-brand-soft text-primary">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <p className="mt-3 font-semibold text-slate-900">{title}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Subtle bottom wave */}
      <svg
        aria-hidden
        viewBox="0 0 1440 80"
        className="-mt-6 w-full text-white"
        preserveAspectRatio="none"
      >
        <path
          fill="currentColor"
          d="M0,32 C240,80 480,0 720,32 C960,64 1200,16 1440,48 L1440,80 L0,80 Z"
        />
      </svg>
    </AppShell>
  );
}
