import { createFileRoute, Link } from "@tanstack/react-router";
import { Settings as SettingsIcon, FileText, Image as ImageIcon, Users, ShieldCheck, ExternalLink } from "lucide-react";

import { Card } from "@/components/common/Card";

export const Route = createFileRoute("/_admin/admin/settings")({
  component: AdminSettingsPage,
});

function AdminSettingsPage() {
  const sections = [
    {
      title: "Homepage content",
      description: "Manage the hero gallery and featured images.",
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
    <div className="space-y-4">
      <header className="flex items-center gap-2">
        <SettingsIcon className="h-5 w-5 text-primary" />
        <h1 className="text-2xl font-bold">Platform settings</h1>
      </header>

      <p className="text-sm text-muted-foreground">
        Quick access to the parts of the platform you can configure.
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        {sections.map((s) => (
          <Link key={s.to} to={s.to as string} className="block">
            <Card className="h-full p-4 transition hover:border-primary/40 hover:shadow-md">
              <div className="flex items-center justify-between">
                {s.icon}
                <ExternalLink className="h-4 w-4 text-muted-foreground" />
              </div>
              <p className="mt-3 font-semibold">{s.title}</p>
              <p className="mt-1 text-xs text-muted-foreground">{s.description}</p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
