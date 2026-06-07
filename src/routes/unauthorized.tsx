import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldX } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { useTranslate } from "@/hooks/useTranslate";

export const Route = createFileRoute("/unauthorized")({
  head: () => ({ meta: [{ title: "403 — Silav Weddings" }] }),
  component: UnauthorizedPage,
});

function UnauthorizedPage() {
  const { t } = useTranslate("common");
  return (
    <AppShell>
      <div className="mx-auto max-w-md py-20 text-center">
        <ShieldX className="mx-auto h-12 w-12 text-destructive" aria-hidden />
        <h1 className="mt-4 text-2xl font-bold">{t("pages.unauthorized_title")}</h1>
        <p className="mt-2 text-muted-foreground">{t("pages.unauthorized_desc")}</p>
        <Link to="/" className="mt-6 inline-flex rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">{t("nav.home")}</Link>
      </div>
    </AppShell>
  );
}
