import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  CalendarCheck,
  Heart,
  MessageCircle,
  Settings as SettingsIcon,
  Search,
  Store,
  ShieldCheck,
} from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/common/Card";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/lib/supabase";
import { vendorsApi } from "@/services/api/vendors.api";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — Silav Weddings" }] }),
  component: DashboardPage,
});

function DashboardPage() {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <AppShell withSidebar>
        <div className="flex h-64 items-center justify-center">
          <LoadingSpinner />
        </div>
      </AppShell>
    );
  }

  if (profile?.role === "admin") return <Navigate to="/admin" />;
  if (profile?.role === "vendor") return <VendorDashboard userId={user!.id} />;
  return <UserDashboard userId={user!.id} />;
}

/* ----------------------------- User dashboard ---------------------------- */

function UserDashboard({ userId }: { userId: string }) {
  const { profile, user } = useAuth();

  const counts = useQuery({
    queryKey: ["user-dashboard", userId],
    queryFn: async () => {
      const head = { count: "exact" as const, head: true };
      const safe = async (p: PromiseLike<{ count: number | null }>) => {
        try { return (await p).count ?? 0; } catch { return 0; }
      };
      const [bookings, saved] = await Promise.all([
        safe(supabase.from("bookings" as never).select("*", head).eq("user_id", userId)),
        safe(supabase.from("saved_vendors" as never).select("*", head).eq("user_id", userId)),
      ]);
      return { bookings, saved, unread: 0 };
    },
  });



  const name =
    [profile?.first_name, profile?.last_name].filter(Boolean).join(" ") ||
    user?.email;

  return (
    <AppShell withSidebar>
      <div className="space-y-6">
        <div>
          <p className="text-sm text-muted-foreground">Welcome back</p>
          <h1 className="text-3xl font-bold">{name}</h1>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            icon={<CalendarCheck className="h-5 w-5 text-primary" />}
            label="My bookings"
            value={counts.data?.bookings ?? 0}
            to="/bookings"
          />
          <StatCard
            icon={<Heart className="h-5 w-5 text-rose-500" />}
            label="Saved vendors"
            value={counts.data?.saved ?? 0}
            to="/saved"
          />
          <StatCard
            icon={<MessageCircle className="h-5 w-5 text-emerald-600" />}
            label="Unread messages"
            value={counts.data?.unread ?? 0}
            to="/messages"
          />
        </div>

        <Card>
          <h2 className="mb-3 text-lg font-semibold">Quick actions</h2>
          <div className="flex flex-wrap gap-2">
            <Link to="/vendors" className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm hover:shadow-md">
              <Search className="h-4 w-4" /> Browse vendors
            </Link>
            <Link to="/bookings/new" className="inline-flex h-10 items-center gap-2 rounded-lg border border-primary px-4 text-sm font-medium text-primary hover:bg-primary/10">
              <CalendarCheck className="h-4 w-4" /> New booking
            </Link>
            <Link to="/vendor/register" className="inline-flex h-10 items-center gap-2 rounded-lg border border-primary px-4 text-sm font-medium text-primary hover:bg-primary/10">
              <Store className="h-4 w-4" /> Become a vendor
            </Link>
            <Link to="/settings" className="inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-medium text-foreground hover:bg-accent">
              <SettingsIcon className="h-4 w-4" /> Settings
            </Link>
          </div>
        </Card>

      </div>
    </AppShell>
  );
}

/* ---------------------------- Vendor dashboard --------------------------- */

function VendorDashboard({ userId }: { userId: string }) {
  const vendorQ = useQuery({
    queryKey: ["vendor", "byUser", userId],
    queryFn: () => vendorsApi.getByUser(userId),
  });

  const vendor = vendorQ.data;

  const stats = useQuery({
    enabled: !!vendor?.id,
    queryKey: ["vendor-stats", vendor?.id],
    queryFn: async () => {
      const head = { count: "exact" as const, head: true };
      const safe = async (p: PromiseLike<{ count: number | null }>) => {
        try { return (await p).count ?? 0; } catch { return 0; }
      };
      const [services, portfolio, bookings, pending] = await Promise.all([
        safe(supabase.from("vendor_services").select("*", head).eq("vendor_id", vendor!.id)),
        safe(supabase.from("vendor_portfolio").select("*", head).eq("vendor_id", vendor!.id)),
        safe(supabase.from("bookings" as never).select("*", head).eq("vendor_id", vendor!.id)),
        safe(
          supabase
            .from("bookings" as never)
            .select("*", head)
            .eq("vendor_id", vendor!.id)
            .eq("status", "requested"),
        ),
      ]);
      return { services, portfolio, bookings, pending };
    },
  });


  if (vendorQ.isLoading) {
    return (
      <AppShell withSidebar>
        <div className="flex h-64 items-center justify-center">
          <LoadingSpinner />
        </div>
      </AppShell>
    );
  }

  if (!vendor) {
    return (
      <AppShell withSidebar>
        <Card className="space-y-4 text-center">
          <Store className="mx-auto h-10 w-10 text-primary" />
          <h2 className="text-xl font-semibold">Set up your vendor profile</h2>
          <p className="text-sm text-muted-foreground">
            You haven't created a vendor listing yet. Add your business to start
            receiving bookings.
          </p>
          <Link to="/vendor/register" className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm hover:shadow-md">
            Create vendor profile
          </Link>
        </Card>
      </AppShell>
    );
  }

  return (
    <AppShell withSidebar>
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm text-muted-foreground">Vendor dashboard</p>
            <h1 className="text-3xl font-bold">{vendor.business_name}</h1>
            <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              Status: {vendor.verification_status}
            </p>
          </div>
          <Link to="/vendor/manage" className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm hover:shadow-md">
            Manage listing
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Services" value={stats.data?.services ?? 0} />
          <StatCard label="Portfolio items" value={stats.data?.portfolio ?? 0} />
          <StatCard label="Total bookings" value={stats.data?.bookings ?? 0} />
          <StatCard label="Pending requests" value={stats.data?.pending ?? 0} />
        </div>

        <Card>
          <h2 className="mb-3 text-lg font-semibold">Shortcuts</h2>
          <div className="flex flex-wrap gap-2">
            <Link to="/vendor/manage" className="inline-flex h-10 items-center gap-2 rounded-lg border border-primary px-4 text-sm font-medium text-primary hover:bg-primary/10">
              Edit profile & services
            </Link>
            <Link to="/bookings" className="inline-flex h-10 items-center gap-2 rounded-lg border border-primary px-4 text-sm font-medium text-primary hover:bg-primary/10">
              Booking requests
            </Link>
            <Link to="/messages" className="inline-flex h-10 items-center gap-2 rounded-lg border border-primary px-4 text-sm font-medium text-primary hover:bg-primary/10">
              Messages
            </Link>
            <Link
              to="/vendors/$vendorId"
              params={{ vendorId: vendor.id }}
              className="inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-medium text-foreground hover:bg-accent"
            >
              View public page
            </Link>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}

/* ------------------------------- StatCard -------------------------------- */

function StatCard({
  label,
  value,
  icon,
  to,
}: {
  label: string;
  value: number | string;
  icon?: React.ReactNode;
  to?: string;
}) {
  const content = (
    <Card className="h-full transition hover:border-primary/40 hover:shadow-md">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">{label}</p>
        {icon}
      </div>
      <p className="mt-2 text-3xl font-bold">{value}</p>
    </Card>
  );
  if (to) {
    return (
      <Link to={to} className="block">
        {content}
      </Link>
    );
  }
  return content;
}
