import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Settings as SettingsIcon,
  FileText,
  Image as ImageIcon,
  Users,
  ShieldCheck,
  ExternalLink,
  Store,
  CalendarCheck,
  Mail,
} from "lucide-react";

import { Card } from "@/components/common/Card";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/_admin/admin/settings")({
  component: AdminSettingsPage,
});

interface Stats {
  users: number;
  vendors: number;
  bookings: number;
  pendingVendors: number;
}

function AdminSettingsPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [adminEmail, setAdminEmail] = useState<string>("");

  useEffect(() => {
    let active = true;
    (async () => {
      const [
        { count: users },
        { count: vendors },
        { count: bookings },
        { count: pendingVendors },
        { data: userRes },
      ] = await Promise.all([
        supabase.from("profiles").select("*", { count: "exact", head: true }),
        supabase.from("vendors").select("*", { count: "exact", head: true }),
        supabase.from("bookings").select("*", { count: "exact", head: true }),
        supabase
          .from("vendors")
          .select("*", { count: "exact", head: true })
          .eq("verification_status", "pending"),
        supabase.auth.getUser(),
      ]);
      if (!active) return;
      setStats({
        users: users ?? 0,
        vendors: vendors ?? 0,
        bookings: bookings ?? 0,
        pendingVendors: pendingVendors ?? 0,
      });
      setAdminEmail(userRes.user?.email ?? "");
    })();
    return () => {
      active = false;
    };
  }, []);

  const statCards = [
    { label: "Users", value: stats?.users, icon: Users },
    { label: "Vendors", value: stats?.vendors, icon: Store },
    { label: "Bookings", value: stats?.bookings, icon: CalendarCheck },
    { label: "Pending verify", value: stats?.pendingVendors, icon: ShieldCheck },
  ];

  const shortcuts = [
    {
      title: "Homepage content",
      description: "Manage hero gallery and featured images.",
      icon: <ImageIcon className="h-5 w-5 text-primary" />,
      to: "/admin/content",
    },
    {
      title: "Vendor verification",
      description: "Review pending vendor applications.",
      icon: <ShieldCheck className="h-5 w-5 text-primary" />,
      to: "/admin/verification",
    },
    {
      title: "User roles",
      description: "Promote users to vendor or admin.",
      icon: <Users className="h-5 w-5 text-primary" />,
      to: "/admin/users",
    },
    {
      title: "Vendor catalog",
      description: "Edit vendor profiles, services and photos.",
      icon: <FileText className="h-5 w-5 text-primary" />,
      to: "/admin/vendors",
    },
  ];

  return (
    <div className="space-y-5">
      <header className="flex items-center gap-2">
        <SettingsIcon className="h-5 w-5 text-primary" />
        <h1 className="text-xl font-bold">Platform settings</h1>
      </header>

      {/* Admin account */}
      <Card className="p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Signed in admin
        </p>
        <div className="mt-2 flex items-center gap-2">
          <Mail className="h-4 w-4 text-primary" />
          <span className="truncate text-sm font-medium">
            {adminEmail || "—"}
          </span>
        </div>
      </Card>

      {/* Stats */}
      <div>
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Platform overview
        </p>
        <div className="grid grid-cols-2 gap-2">
          {statCards.map((s) => {
            const Icon = s.icon;
            return (
              <Card key={s.label} className="p-3">
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4 text-primary" />
                  <p className="text-[11px] text-muted-foreground">{s.label}</p>
                </div>
                <p className="mt-1 text-xl font-bold">
                  {s.value ?? "—"}
                </p>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Shortcuts */}
      <div>
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Manage
        </p>
        <div className="grid gap-2">
          {shortcuts.map((s) => (
            <Link key={s.to} to={s.to as string} className="block">
              <Card className="p-3 transition hover:border-primary/40 hover:shadow-md">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">{s.icon}</div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">{s.title}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {s.description}
                    </p>
                  </div>
                  <ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground" />
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
