import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

import { AppShell } from "@/components/layout/AppShell";
import { useAuth } from "@/hooks/useAuth";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [{ title: "Dashboard — Evently" }],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const { t } = useTranslation();
  const { profile, user } = useAuth();
  return (
    <AppShell>
      <div className="space-y-4">
        <h1 className="text-3xl font-semibold">{t("nav.dashboard")}</h1>
        <div className="rounded-xl border border-border bg-card p-6">
          <p className="text-sm text-muted-foreground">Signed in as</p>
          <p className="text-lg font-medium">
            {profile?.first_name ?? ""} {profile?.last_name ?? ""}
          </p>
          <p className="text-sm text-muted-foreground">{user?.email}</p>
          <p className="mt-3 text-xs text-muted-foreground">
            Role: <span className="font-mono">{profile?.role ?? "—"}</span>
          </p>
        </div>
      </div>
    </AppShell>
  );
}