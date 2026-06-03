import { createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/layout/AppShell";

export const Route = createFileRoute("/_admin/admin")({
  head: () => ({
    meta: [{ title: "Admin — Evently" }],
  }),
  component: AdminHome,
});

function AdminHome() {
  return (
    <AppShell>
      <div className="space-y-4">
        <h1 className="text-3xl font-semibold">Admin</h1>
        <p className="text-muted-foreground">
          Vendor approvals, bookings, payments and site content land here in
          later steps.
        </p>
      </div>
    </AppShell>
  );
}