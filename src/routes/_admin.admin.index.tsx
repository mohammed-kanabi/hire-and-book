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

import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/_admin/admin/")({
  head: () => ({ meta: [{ title: "Admin — Silav Weddings" }] }),
  component: AdminDashboardPage,
});

const SERIF = "'Newsreader', ui-serif, Georgia, serif";

function AdminDashboardPage() {
  const metrics = useQuery({
    queryKey: ["admin", "metrics", "core"],
    queryFn: async () => {
      const head = { count: "exact" as const, head: true };
      const safe = async (p: PromiseLike<{ count: number | null }>) => {
        try {
          return (await p).count ?? 0;
        } catch {
          return 0;
        }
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

  const d = metrics.data;

  return (
    <div className="space-y-8 text-[#3A3335]">
      {/* Editorial header */}
      <header>
        <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8C857D]">
          Overview
        </span>
        <h1
          className="mt-1 text-4xl italic leading-tight text-[#3A3335] lg:text-5xl"
          style={{ fontFamily: SERIF }}
        >
          Admin dashboard
        </h1>
        <p className="mt-2 max-w-md text-sm text-[#8C857D]">
          A calm view of everything happening across the platform — vendors,
          users, content, and bookings.
        </p>
        <Link
          to="/admin/settings"
          className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#E8E2DA] bg-white px-4 py-2 text-sm font-medium text-[#3A3335] transition-colors hover:bg-[#F2EDE4]"
        >
          <SettingsIcon className="h-4 w-4 text-[#D97757]" strokeWidth={1.75} />
          Platform settings
        </Link>
      </header>

      {/* Stats */}
      {metrics.isLoading ? (
        <div className="flex h-40 items-center justify-center">
          <LoadingSpinner />
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-3">
          <StatCard
            label="Users"
            value={d?.users}
            to="/admin/users"
            icon={<Users className="h-6 w-6" strokeWidth={1.5} />}
          />
          <StatCard
            label="Vendors"
            value={d?.vendors}
            to="/admin/vendors"
            icon={<Store className="h-6 w-6" strokeWidth={1.5} />}
          />

          <div className="grid grid-cols-2 gap-3">
            <MiniStat
              label="Approved"
              value={d?.approved}
              dotClass="bg-emerald-500"
              to="/admin/vendors"
            />
            <MiniStat
              label="Pending"
              value={d?.pending}
              dotClass="bg-amber-500"
              to="/admin/verification"
            />
          </div>

          <StatCard
            label="Services"
            value={d?.services}
            to="/admin/content"
            icon={<Layers className="h-6 w-6" strokeWidth={1.5} />}
          />
          <StatCard
            label="Portfolio photos"
            value={d?.portfolio}
            to="/admin/content"
            icon={<ImageIcon className="h-6 w-6" strokeWidth={1.5} />}
          />
          <StatCard
            label="Verification queue"
            value={d?.pending}
            to="/admin/verification"
            icon={<ShieldCheck className="h-6 w-6" strokeWidth={1.5} />}
          />
        </section>
      )}

      {/* Quick links */}
      <section className="border-t border-[#E8E2DA] pt-6">
        <h2
          className="mb-4 text-xl italic text-[#3A3335]"
          style={{ fontFamily: SERIF }}
        >
          Quick links
        </h2>
        <div className="flex flex-wrap gap-2">
          {[
            { to: "/admin/users", label: "Manage users" },
            { to: "/admin/vendors", label: "Manage vendors" },
            { to: "/admin/verification", label: "Verification queue" },
            { to: "/admin/content", label: "Homepage content" },
            { to: "/admin/bookings", label: "Bookings" },
            { to: "/admin/payments", label: "Payments" },
            { to: "/admin/support", label: "Support inbox" },
            { to: "/admin/theme", label: "Theme studio" },
          ].map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="rounded-full border border-[#E8E2DA] bg-white px-4 py-1.5 text-xs font-medium text-[#3A3335] transition-colors hover:border-[#D97757] hover:text-[#D97757]"
            >
              {l.label}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ----------------------------- Stat tiles ----------------------------- */

function StatCard({
  label,
  value,
  icon,
  to,
}: {
  label: string;
  value: number | undefined;
  icon: React.ReactNode;
  to: string;
}) {
  return (
    <Link
      to={to}
      className="flex items-start justify-between rounded-2xl border border-[#E8E2DA] bg-[#FAF7F2] p-5 transition-colors hover:border-[#D97757]/40 hover:bg-white"
    >
      <div className="flex flex-col">
        <span className="text-sm text-[#8C857D]">{label}</span>
        <span
          className="mt-1 text-3xl font-semibold text-[#3A3335]"
          style={{ fontFamily: SERIF }}
        >
          {value ?? "—"}
        </span>
      </div>
      <span className="text-[#D97757] opacity-60">{icon}</span>
    </Link>
  );
}

function MiniStat({
  label,
  value,
  dotClass,
  to,
}: {
  label: string;
  value: number | undefined;
  dotClass: string;
  to: string;
}) {
  return (
    <Link
      to={to}
      className="rounded-2xl border border-[#E8E2DA] bg-[#FAF7F2] p-5 transition-colors hover:border-[#D97757]/40 hover:bg-white"
    >
      <span className="text-xs uppercase tracking-wider text-[#8C857D]">
        {label}
      </span>
      <div className="mt-1 flex items-center justify-between">
        <span
          className="text-2xl text-[#3A3335]"
          style={{ fontFamily: SERIF }}
        >
          {value ?? "—"}
        </span>
        <span className={`h-2 w-2 rounded-full ${dotClass}`} />
      </div>
    </Link>
  );
}
