import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

import { AppShell } from "@/components/layout/AppShell";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Evently — Vendor marketplace & bookings" },
      {
        name: "description",
        content:
          "Browse trusted vendors and request bookings in minutes — catering, photography, venues, decoration and more.",
      },
      { property: "og:title", content: "Evently — Vendor marketplace & bookings" },
      {
        property: "og:description",
        content:
          "Browse trusted vendors and request bookings in minutes — catering, photography, venues, decoration and more.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  const { t } = useTranslation();
  return (
    <AppShell>
      <section className="flex flex-col items-start gap-6 py-12">
        <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          {t("app.name")}
        </h1>
        <p className="max-w-2xl text-lg text-muted-foreground">
          {t("app.tagline")}
        </p>
        <div className="flex gap-3">
          <Link
            to="/auth"
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            {t("nav.sign_in")}
          </Link>
        </div>
        <p className="text-xs text-muted-foreground">
          Real vendor browsing arrives in Step 4. The backend, auth, route
          guards, i18n (en / ar / ckb) and design tokens are live now.
        </p>
      </section>
    </AppShell>
  );
}
