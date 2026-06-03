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
      <section className="py-12 lg:py-20">
        <div className="max-w-3xl">
          <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            {t("app_name")}
          </h1>
          <p className="mt-4 text-lg text-muted-foreground sm:text-xl">
            {t("tagline_full")}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/vendors"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              <Search className="h-4 w-4" /> {t("nav.vendors")}
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-5 py-3 text-sm font-semibold hover:bg-accent"
            >
              {t("nav.sign_up")}
            </Link>
          </div>
        </div>
        <div className="mt-16 grid gap-6 sm:grid-cols-3">
          {[
            { i: Search, t: t("links.vendors") },
            { i: CalendarCheck, t: t("nav.my_bookings") },
            { i: ShieldCheck, t: t("pages.vendor_verification") },
          ].map(({ i: Icon, t: title }) => (
            <div key={title} className="rounded-xl border border-border bg-card p-6">
              <Icon className="h-6 w-6 text-primary" aria-hidden />
              <p className="mt-3 font-semibold">{title}</p>
            </div>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
