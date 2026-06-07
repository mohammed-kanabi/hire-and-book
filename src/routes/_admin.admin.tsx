import { createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/common/Card";
import { useTranslate } from "@/hooks/useTranslate";

export const Route = createFileRoute("/_admin/admin")({
  head: () => ({ meta: [{ title: "Admin — Silav Weddings" }] }),
  component: AdminDashboardPage,
});

function AdminDashboardPage() {
  const { t } = useTranslate("common");
  return (
    <AppShell withSidebar>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">{t("pages.admin_dashboard")}</h1>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            t("nav.users"), t("nav.vendors"), t("pages.admin_bookings"),
            t("nav.payments"), t("nav.content"), t("nav.verification"),
          ].map((label) => (
            <Card key={label}>
              <p className="text-sm text-muted-foreground">{label}</p>
              <p className="mt-1 text-2xl font-bold">—</p>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
