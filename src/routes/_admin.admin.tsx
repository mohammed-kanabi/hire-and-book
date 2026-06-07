import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Users,
  Store,
  ShieldCheck,
  Image as ImageIcon,
  Settings as SettingsIcon,
  Layers,
} from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/common/Card";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { supabase } from "@/lib/supabase";
import { useTranslate } from "@/hooks/useTranslate";

export const Route = createFileRoute("/_admin/admin")({
  head: () => ({ meta: [{ title: "Admin — Silav Weddings" }] }),
  component: AdminDashboardPage,
});

function AdminDashboardPage() {
  const { t } = useTranslate("common");

  const metrics = useQuery({
    queryKey: ["admin", "metrics", "core"],
    queryFn: async () => {
      const head = { count: "exact" as const, head: true };
      const safe = async (p: PromiseLike<{ count: number | null }>) => {
        try { return (await p).count ?? 0; } catch { return 0; }
      };
      const [users, vendors, approved, pending, services, portfolio] =
        await Promise.all([
          safe(supabase.from("profiles").select("*", head)),
          safe(supabase.from("vendors").select("*", head)),
          safe(
            supabase
              .from("vendors")
              .select("*", head)
              .eq("verification_status", "approved"),
          ),
          safe(
            supabase
              .from("vendors")
              .select("*", head)
              .eq("verification_status", "pending"),
          ),
          safe(supabase.from("vendor_services").select("*", head)),
          safe(supabase.from("vendor_portfolio").select("*", head)),
        ]);
      return { users, vendors, approved, pending, services, portfolio };
    },
  });

  const tiles = [
    { label: "Users", value: metrics.data?.users, icon: <Users className="h-5 w-5 text-primary" />, to: "/admin/users" },
    { label: "Vendors", value: metrics.data?.vendors, icon: <Store className="h-5 w-5 text-primary" />, to: "/admin/vendors" },
    { label: "Approved", value: metrics.data?.approved, icon: <ShieldCheck className="h-5 w-5 text-emerald-600" />, to: "/admin/vendors" },
    { label: "Pending review", value: metrics.data?.pending, icon: <ShieldCheck className="h-5 w-5 text-amber-600" />, to: "/admin/verification" },
    { label: "Services", value: metrics.data?.services, icon: <Layers className="h-5 w-5 text-primary" />, to: "/admin/content" },
    { label: "Portfolio photos", value: metrics.data?.portfolio, icon: <ImageIcon className="h-5 w-5 text-primary" />, to: "/admin/content" },
  ];

  return (
    <AppShell withSidebar>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-sm text-muted-foreground">Overview</p>
            <h1 className="text-3xl font-bold">{t("pages.admin_dashboard")}</h1>
          </div>
          <Link
            to="/admin/settings"
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-primary px-4 text-sm font-medium text-primary hover:bg-primary/10"
          >
            <SettingsIcon className="h-4 w-4" /> Platform settings
          </Link>
        </div>

        {metrics.isLoading ? (
          <div className="flex h-40 items-center justify-center">
            <LoadingSpinner />
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tiles.map((tile) => (
              <Link key={tile.label} to={tile.to} className="block">
                <Card className="h-full transition hover:border-primary/40 hover:shadow-md">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm text-muted-foreground">{tile.label}</p>
                    {tile.icon}
                  </div>
                  <p className="mt-2 text-3xl font-bold">{tile.value ?? "—"}</p>
                </Card>
              </Link>
            ))}
          </div>
        )}

        <Card>
          <h2 className="mb-3 text-lg font-semibold">Quick links</h2>
          <div className="flex flex-wrap gap-2">
            {[
              { to: "/admin/users", label: "Manage users" },
              { to: "/admin/vendors", label: "Manage vendors" },
              { to: "/admin/verification", label: "Verification queue" },
              { to: "/admin/content", label: "Homepage content" },
              { to: "/admin/bookings", label: "Bookings" },
              { to: "/admin/payments", label: "Payments" },
            ].map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="inline-flex h-9 items-center rounded-lg border border-border px-3 text-sm font-medium text-foreground hover:bg-accent"
              >
                {l.label}
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
