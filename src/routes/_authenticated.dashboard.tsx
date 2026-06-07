import { createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/common/Card";
import { useAuth } from "@/hooks/useAuth";
import { useTranslate } from "@/hooks/useTranslate";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — Silav Weddings" }] }),
  component: DashboardPage,
});

function DashboardPage() {
  const { t } = useTranslate("common");
  const { profile, user } = useAuth();
  return (
    <AppShell withSidebar>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">{t("nav.dashboard")}</h1>
        <Card>
          <p className="text-sm text-muted-foreground">Signed in as</p>
          <p className="text-lg font-semibold">
            {[profile?.first_name, profile?.last_name].filter(Boolean).join(" ") || user?.email}
          </p>
          <p className="text-sm text-muted-foreground">{user?.email}</p>
          <p className="mt-3 text-xs text-muted-foreground">
            Role: <span className="font-mono">{profile?.role ?? "—"}</span>
          </p>
        </Card>
      </div>
    </AppShell>
  );
}
