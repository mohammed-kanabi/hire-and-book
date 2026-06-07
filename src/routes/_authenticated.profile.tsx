import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Mail,
  ShieldCheck,
  Store,
  CalendarCheck,
  Heart,
  MessageCircle,
  LogOut,
  Save,
  Briefcase,
  Award,
  Users,
  CreditCard,
  FileText,
  BadgeCheck,
  ChevronDown,
} from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/common/Card";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { ImageUploader } from "@/components/common/ImageUploader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/lib/supabase";
import { vendorsApi } from "@/services/api/vendors.api";
import { useUnreadMessagesCount } from "@/hooks/useUnreadCounts";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({ meta: [{ title: "Profile — Silav Weddings" }] }),
  component: ProfilePage,
});

type TabItem = { value: string; label: string; badge?: number };

function TabsMenu({ value, items }: { value: string; items: TabItem[] }) {
  const [open, setOpen] = useState(false);
  const current = items.find((i) => i.value === value) ?? items[0];
  return (
    <div className="relative w-full select-none">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground shadow-sm"
      >
        <span className="inline-flex items-center gap-2">
          {current.label}
          {current.badge ? (
            <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold leading-none text-white">
              {current.badge > 9 ? "9+" : current.badge}
            </span>
          ) : null}
        </span>
        <ChevronDown
          className={`h-4 w-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div
          className="absolute z-20 mt-2 w-full rounded-xl border border-border bg-card p-1 shadow-lg"
          onClick={() => setOpen(false)}
        >
          <TabsList className="flex w-full flex-col h-auto gap-1 bg-transparent p-0">
            {items.map((i) => (
              <TabsTrigger
                key={i.value}
                value={i.value}
                className="relative w-full justify-start"
              >
                {i.label}
                {i.badge ? (
                  <span className="ml-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold leading-none text-white">
                    {i.badge > 9 ? "9+" : i.badge}
                  </span>
                ) : null}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
      )}
    </div>
  );
}

function ProfilePage() {
  const { user, profile, loading, signOut, refreshProfile } = useAuth();

  if (loading || !user) {
    return (
      <AppShell>
        <div className="flex h-64 items-center justify-center">
          <LoadingSpinner />
        </div>
      </AppShell>
    );
  }

  const role = (profile?.role ?? "customer") as "customer" | "vendor" | "admin";

  return (
    <AppShell>
      <div className="space-y-5">
        <ProfileHero
          user={user}
          profile={profile}
          role={role}
          onSignOut={async () => {
            try {
              await signOut();
            } catch {
              toast.error("Failed to sign out");
            }
          }}
          onSaved={refreshProfile}
        />

        {role === "customer" && <CustomerTabs userId={user.id} />}
        {role === "vendor" && <VendorTabs userId={user.id} />}
        {role === "admin" && <AdminTabs />}
      </div>
    </AppShell>
  );
}

/* ---------------------- Unified hero + edit card ----------------------- */

function ProfileHero({
  user,
  profile,
  role,
  onSignOut,
  onSaved,
}: {
  user: { id: string; email?: string | null };
  profile: any;
  role: "customer" | "vendor" | "admin";
  onSignOut: () => void;
  onSaved: () => Promise<void> | void;
}) {
  const emailName = user.email?.split("@")[0] ?? "";
  const initialName =
    profile?.display_name ||
    [profile?.first_name, profile?.last_name].filter(Boolean).join(" ") ||
    emailName ||
    "";
  const [name, setName] = useState(initialName);
  const [avatar, setAvatar] = useState<string>(profile?.avatar_url ?? "");
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);

  useEffect(() => setName(initialName), [initialName]);
  useEffect(() => setAvatar(profile?.avatar_url ?? ""), [profile?.avatar_url]);

  const displayName = name || emailName || "Member";
  const initials = displayName
    .split(" ")
    .map((s: string) => s[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const roleLabel =
    role === "admin" ? "Administrator" : role === "vendor" ? "Vendor" : "Customer";

  const save = async (patch: { display_name?: string | null; avatar_url?: string | null }) => {
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update(patch as any)
      .eq("id", user.id);
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return false;
    }
    await onSaved();
    return true;
  };

  const handleAvatarChange = async (url: string) => {
    setAvatar(url);
    const ok = await save({ avatar_url: url || null });
    if (ok) toast.success(url ? "Photo updated" : "Photo removed");
  };

  const handleNameSave = async () => {
    const ok = await save({ display_name: name.trim() || null });
    if (ok) {
      toast.success("Name updated");
      setEditing(false);
    }
  };

  return (
    <Card padded={false} className="overflow-hidden border-border/60 select-none">
      {/* Gradient banner */}
      <div className="relative h-32 bg-gradient-to-br from-primary/80 via-primary to-primary/60">
        <button
          type="button"
          onClick={onSignOut}
          className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md hover:bg-white/25"
        >
          <LogOut className="h-3.5 w-3.5" /> Log out
        </button>
      </div>

      <div className="px-5 pb-5 -mt-12">
        {/* Avatar with floating edit chip */}
        <div className="relative inline-block">
          <div className="rounded-2xl bg-card p-1 shadow-lg">
            <div className="w-24 overflow-hidden rounded-xl">
              <ImageUploader
                value={avatar}
                onChange={handleAvatarChange}
                bucket="avatars"
                folder={user.id}
                aspect="square"
              />
            </div>
          </div>
        </div>

        {/* Identity block */}
        <div className="mt-4 flex flex-col gap-1">
          <span className="inline-flex w-fit items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
            <ShieldCheck className="h-3 w-3" /> {roleLabel}
          </span>

          {editing ? (
            <div className="mt-1 flex items-center gap-2">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                autoFocus
                className="h-10 min-w-0 flex-1 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-primary"
              />
              <button
                type="button"
                onClick={handleNameSave}
                disabled={saving}
                className="inline-flex h-10 items-center gap-1 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" />
                {saving ? "…" : "Save"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditing(false);
                  setName(initialName);
                }}
                className="text-xs font-medium text-muted-foreground hover:text-foreground"
              >
                Cancel
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <h1 className="truncate text-xl font-bold text-foreground">
                {displayName}
              </h1>
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="shrink-0 text-sm font-medium text-primary hover:underline"
              >
                Edit
              </button>
            </div>
          )}

          <p className="flex items-center gap-1.5 truncate text-sm text-muted-foreground">
            <Mail className="h-4 w-4 shrink-0" /> {user.email}
          </p>
        </div>

        <span className="sr-only">{initials}</span>
      </div>
    </Card>
  );
}



/* ----------------------------- Stat tile -------------------------------- */

function Stat({
  icon,
  iconTone = "primary",
  label,
  value,
  to,
}: {
  icon: React.ReactNode;
  iconTone?: "primary" | "rose" | "amber";
  label: string;
  value: number | string;
  to?: string;
}) {
  const tone =
    iconTone === "rose"
      ? "bg-rose-50 text-rose-600"
      : iconTone === "amber"
        ? "bg-amber-50 text-amber-600"
        : "bg-primary/10 text-primary";
  const body = (
    <div className="h-full rounded-2xl border border-border/60 bg-card p-4 shadow-sm transition hover:border-primary/40 hover:shadow-md">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${tone}`}>
          {icon}
        </span>
      </div>
      <p className="mt-2 text-2xl font-bold text-foreground">{value}</p>
    </div>
  );
  return to ? (
    <Link to={to} className="block">
      {body}
    </Link>
  ) : (
    body
  );
}


/* ------------------------------ Helpers --------------------------------- */

const safeCount = async (
  p: PromiseLike<{ count: number | null }>,
): Promise<number> => {
  try {
    return (await p).count ?? 0;
  } catch {
    return 0;
  }
};

/* --------------------------- Customer tabs ------------------------------ */

function CustomerTabs({ userId }: { userId: string }) {
  const counts = useQuery({
    queryKey: ["profile-customer", userId],
    queryFn: async () => {
      const head = { count: "exact" as const, head: true };
      const [bookings, saved] = await Promise.all([
        safeCount(
          supabase
            .from("bookings" as never)
            .select("*", head)
            .eq("user_id", userId),
        ),
        safeCount(
          supabase
            .from("saved_vendors" as never)
            .select("*", head)
            .eq("user_id", userId),
        ),
      ]);
      return { bookings, saved };
    },
  });

  const unreadMsgs = useUnreadMessagesCount();
  const unread = unreadMsgs.data ?? 0;

  return (
    <Tabs defaultValue="overview" className="w-full">
      <TabsList className="flex w-full flex-col h-auto gap-1 select-none">
        <TabsTrigger value="overview" className="w-full justify-start">Overview</TabsTrigger>
        <TabsTrigger value="bookings" className="w-full justify-start">Bookings</TabsTrigger>
        <TabsTrigger value="saved" className="w-full justify-start">Saved</TabsTrigger>
        <TabsTrigger value="messages" className="relative w-full justify-start">
          Messages
          {unread > 0 && (
            <span className="ml-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold leading-none text-white">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </TabsTrigger>
      </TabsList>

      <TabsContent value="overview" className="mt-4 space-y-5">
        <div className="grid grid-cols-2 gap-3">
          <Stat
            icon={<CalendarCheck className="h-4 w-4" />}
            label="My bookings"
            value={counts.data?.bookings ?? 0}
            to="/bookings"
          />
          <Stat
            icon={<Heart className="h-4 w-4" />}
            iconTone="rose"
            label="Saved vendors"
            value={counts.data?.saved ?? 0}
            to="/saved"
          />
        </div>
        <div className="space-y-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">
            Quick actions
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <QuickLink to="/vendors" variant="primary" icon={<Store />}>
              Browse vendors
            </QuickLink>
            <QuickLink to="/bookings/new" icon={<CalendarCheck />}>
              New booking
            </QuickLink>
            <QuickLink to="/messages" icon={<MessageCircle />}>
              Messages
            </QuickLink>
            <QuickLink to="/vendor/register" icon={<Briefcase />}>
              Become a vendor
            </QuickLink>
          </div>
        </div>
      </TabsContent>


      <TabsContent value="bookings" className="mt-4">
        <Card className="text-center">
          <CalendarCheck className="mx-auto h-8 w-8 text-primary" />
          <p className="mt-2 text-sm font-medium">
            {counts.data?.bookings ?? 0} bookings
          </p>
          <Link
            to="/bookings"
            className="mt-3 inline-flex h-9 items-center rounded-lg bg-primary px-4 text-xs font-medium text-primary-foreground"
          >
            Open bookings
          </Link>
        </Card>
      </TabsContent>

      <TabsContent value="saved" className="mt-4">
        <Card className="text-center">
          <Heart className="mx-auto h-8 w-8 text-rose-500" />
          <p className="mt-2 text-sm font-medium">
            {counts.data?.saved ?? 0} saved vendors
          </p>
          <Link
            to="/saved"
            className="mt-3 inline-flex h-9 items-center rounded-lg bg-primary px-4 text-xs font-medium text-primary-foreground"
          >
            Open favorites
          </Link>
        </Card>
      </TabsContent>

      <TabsContent value="messages" className="mt-4">
        <Card className="text-center">
          <MessageCircle className="mx-auto h-8 w-8 text-primary" />
          <p className="mt-2 text-sm font-medium">
            {unread > 0 ? `${unread} new message${unread === 1 ? "" : "s"}` : "No new messages"}
          </p>
          <Link
            to="/messages"
            className="mt-3 inline-flex h-9 items-center rounded-lg bg-primary px-4 text-xs font-medium text-primary-foreground"
          >
            Open inbox
          </Link>
        </Card>
      </TabsContent>
    </Tabs>
  );
}

/* ----------------------------- Vendor tabs ------------------------------ */

function VendorTabs({ userId }: { userId: string }) {
  const vendorQ = useQuery({
    queryKey: ["vendor", "byUser", userId],
    queryFn: () => vendorsApi.getByUser(userId),
  });
  const vendor = vendorQ.data;

  const portfolioQ = useQuery({
    enabled: !!vendor?.id,
    queryKey: ["vendor-portfolio", vendor?.id],
    queryFn: () => vendorsApi.portfolio(vendor!.id),
  });

  const servicesQ = useQuery({
    enabled: !!vendor?.id,
    queryKey: ["vendor-services", vendor?.id],
    queryFn: () => vendorsApi.services(vendor!.id),
  });

  const unreadMsgs = useUnreadMessagesCount();
  const unread = unreadMsgs.data ?? 0;

  if (!vendor) {
    return (
      <Card className="text-center">
        <Store className="mx-auto h-10 w-10 text-primary" />
        <h3 className="mt-2 text-base font-semibold">No vendor profile yet</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Create your business listing to start receiving bookings.
        </p>
        <Link
          to="/vendor/register"
          className="mt-3 inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"
        >
          Create vendor profile
        </Link>
      </Card>
    );
  }

  const portfolio = portfolioQ.data ?? [];
  const services = servicesQ.data ?? [];

  return (
    <Tabs defaultValue="overview" className="w-full">
      <TabsList className="flex w-full flex-col h-auto gap-1 select-none">
        <TabsTrigger value="overview" className="w-full justify-start">Overview</TabsTrigger>
        <TabsTrigger value="manage" className="w-full justify-start">Manage</TabsTrigger>
        <TabsTrigger value="work" className="w-full justify-start">Photos</TabsTrigger>
        <TabsTrigger value="services" className="w-full justify-start">Services</TabsTrigger>
        <TabsTrigger value="messages" className="relative w-full justify-start">
          Messages
          {unread > 0 && (
            <span className="ml-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold leading-none text-white">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </TabsTrigger>
      </TabsList>

      <TabsContent value="manage" className="mt-4 space-y-3">
        <Link
          to="/vendor/manage"
          className="flex items-center justify-between rounded-2xl border border-primary/30 bg-gradient-to-r from-primary/15 via-primary/10 to-accent/30 px-4 py-3 shadow-sm transition hover:shadow-md"
        >
          <span className="flex items-center gap-2 text-sm font-semibold">
            <Briefcase className="h-4 w-4 text-primary" /> Open vendor management
          </span>
          <span className="text-xs text-muted-foreground">Go →</span>
        </Link>
        <Card>
          <h3 className="mb-2 text-sm font-semibold">What you can manage</h3>
          <ul className="space-y-2 text-xs text-muted-foreground">
            <li>• Upload cover image and portfolio photos</li>
            <li>• Edit business details and contact info</li>
            <li>• Add or remove services and pricing</li>
            <li>• View your public vendor page</li>
          </ul>
        </Card>
      </TabsContent>


      <TabsContent value="overview" className="mt-4 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <Stat
            icon={<Briefcase className="h-4 w-4 text-primary" />}
            label="Portfolio items"
            value={portfolio.length}
          />
          <Stat
            icon={<Award className="h-4 w-4 text-amber-500" />}
            label="Services"
            value={services.length}
          />
        </div>
        <Card>
          <h3 className="mb-2 text-sm font-semibold">{vendor.business_name}</h3>
          <p className="text-xs text-muted-foreground capitalize">
            {vendor.business_type} · Status: {vendor.verification_status}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <QuickLink to="/vendor/manage" icon={<Briefcase className="h-4 w-4" />}>
              Manage listing
            </QuickLink>
            <Link
              to="/vendors/$vendorId"
              params={{ vendorId: vendor.id }}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-xs font-medium hover:bg-accent"
            >
              View public page
            </Link>
          </div>
        </Card>
      </TabsContent>

      <TabsContent value="work" className="mt-4">
        {portfolio.length === 0 ? (
          <Card className="text-center">
            <Briefcase className="mx-auto h-8 w-8 text-primary" />
            <p className="mt-2 text-sm font-medium">No work uploaded yet</p>
            <p className="text-xs text-muted-foreground">
              Showcase past events to attract more clients.
            </p>
            <Link
              to="/vendor/manage"
              className="mt-3 inline-flex h-9 items-center rounded-lg bg-primary px-4 text-xs font-medium text-primary-foreground"
            >
              Add portfolio item
            </Link>
          </Card>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {portfolio.map((p: any) => (
              <div
                key={p.id}
                className="aspect-square overflow-hidden rounded-xl bg-muted"
              >
                {p.image_url ? (
                  <img
                    src={p.image_url}
                    alt={p.title ?? "work"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
                    {p.title ?? "Untitled"}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </TabsContent>

      <TabsContent value="services" className="mt-4 space-y-2">
        {services.length === 0 ? (
          <Card className="text-center">
            <Award className="mx-auto h-8 w-8 text-amber-500" />
            <p className="mt-2 text-sm font-medium">No services listed</p>
            <Link
              to="/vendor/manage"
              className="mt-3 inline-flex h-9 items-center rounded-lg bg-primary px-4 text-xs font-medium text-primary-foreground"
            >
              Add a service
            </Link>
          </Card>
        ) : (
          services.map((s: any) => (
            <Card key={s.id} className="flex items-center justify-between">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{s.name}</p>
                {s.description && (
                  <p className="truncate text-xs text-muted-foreground">
                    {s.description}
                  </p>
                )}
              </div>
              {s.price != null && (
                <span className="ml-2 shrink-0 text-sm font-semibold text-primary">
                  ${s.price}
                </span>
              )}
            </Card>
          ))
        )}
      </TabsContent>

      <TabsContent value="messages" className="mt-4">
        <Card className="text-center">
          <MessageCircle className="mx-auto h-8 w-8 text-primary" />
          <p className="mt-2 text-sm font-medium">
            {unread > 0 ? `${unread} new message${unread === 1 ? "" : "s"}` : "No new messages"}
          </p>
          <Link
            to="/messages"
            className="mt-3 inline-flex h-9 items-center rounded-lg bg-primary px-4 text-xs font-medium text-primary-foreground"
          >
            Open inbox
          </Link>
        </Card>
      </TabsContent>
    </Tabs>
  );
}

/* ------------------------------ Admin tabs ------------------------------ */

function AdminTabs() {
  const stats = useQuery({
    queryKey: ["profile-admin-stats"],
    queryFn: async () => {
      const head = { count: "exact" as const, head: true };
      const [users, vendors, pending] = await Promise.all([
        safeCount(supabase.from("profiles").select("*", head)),
        safeCount(supabase.from("vendors").select("*", head)),
        safeCount(
          supabase
            .from("vendors")
            .select("*", head)
            .eq("verification_status", "pending"),
        ),
      ]);
      return { users, vendors, pending };
    },
  });

  const unreadMsgs = useUnreadMessagesCount();
  const unread = unreadMsgs.data ?? 0;

  return (
    <>
      <Link
        to="/admin"
        className="flex items-center justify-between rounded-2xl border border-primary/30 bg-gradient-to-r from-primary/15 via-primary/10 to-accent/30 px-4 py-3 shadow-sm transition hover:shadow-md"
      >
        <span className="flex items-center gap-2 text-sm font-semibold">
          <ShieldCheck className="h-4 w-4 text-primary" /> Open admin panel
        </span>
        <span className="text-xs text-muted-foreground">Go →</span>
      </Link>

    <Tabs defaultValue="overview" className="w-full">
      <TabsList className="flex w-full flex-col h-auto gap-1 select-none">
        <TabsTrigger value="overview" className="w-full justify-start">Overview</TabsTrigger>
        <TabsTrigger value="manage" className="w-full justify-start">Manage</TabsTrigger>
        <TabsTrigger value="messages" className="relative w-full justify-start">
          Messages
          {unread > 0 && (
            <span className="ml-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold leading-none text-white">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </TabsTrigger>
      </TabsList>

      <TabsContent value="overview" className="mt-4 space-y-3">
        <div className="grid grid-cols-3 gap-3">
          <Stat
            icon={<Users className="h-4 w-4 text-primary" />}
            label="Users"
            value={stats.data?.users ?? 0}
            to="/admin/users"
          />
          <Stat
            icon={<Store className="h-4 w-4 text-primary" />}
            label="Vendors"
            value={stats.data?.vendors ?? 0}
            to="/admin/vendors"
          />
          <Stat
            icon={<BadgeCheck className="h-4 w-4 text-amber-500" />}
            label="Pending"
            value={stats.data?.pending ?? 0}
            to="/admin/verification"
          />
        </div>
      </TabsContent>

      <TabsContent value="manage" className="mt-4 space-y-2">
        <QuickRow to="/admin/bookings" icon={<CalendarCheck className="h-4 w-4" />} label="Bookings" />
        <QuickRow to="/admin/payments" icon={<CreditCard className="h-4 w-4" />} label="Payments" />
        <QuickRow to="/admin/content" icon={<FileText className="h-4 w-4" />} label="Content" />
        <QuickRow to="/admin/verification" icon={<BadgeCheck className="h-4 w-4" />} label="Verification" />
        <QuickRow to="/admin/settings" icon={<ShieldCheck className="h-4 w-4" />} label="Settings" />
      </TabsContent>

      <TabsContent value="messages" className="mt-4">
        <Card className="text-center">
          <MessageCircle className="mx-auto h-8 w-8 text-primary" />
          <p className="mt-2 text-sm font-medium">
            {unread > 0 ? `${unread} new message${unread === 1 ? "" : "s"}` : "No new messages"}
          </p>
          <Link
            to="/messages"
            className="mt-3 inline-flex h-9 items-center rounded-lg bg-primary px-4 text-xs font-medium text-primary-foreground"
          >
            Open inbox
          </Link>
        </Card>
      </TabsContent>
    </Tabs>
    </>
  );
}

/* --------------------------- Small components --------------------------- */

function QuickLink({
  to,
  icon,
  variant = "default",
  children,
}: {
  to: string;
  icon: React.ReactNode;
  variant?: "default" | "primary";
  children: React.ReactNode;
}) {
  if (variant === "primary") {
    return (
      <Link
        to={to}
        className="flex flex-col items-center justify-center gap-2 rounded-2xl bg-primary p-4 text-primary-foreground shadow-lg shadow-primary/20 transition active:scale-95"
      >
        <span className="[&_svg]:h-6 [&_svg]:w-6">{icon}</span>
        <span className="text-xs font-semibold">{children}</span>
      </Link>
    );
  }
  return (
    <Link
      to={to}
      className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-border/60 bg-card p-4 text-foreground shadow-sm transition hover:border-primary/40 hover:shadow-md active:scale-95"
    >
      <span className="text-primary [&_svg]:h-6 [&_svg]:w-6">{icon}</span>
      <span className="text-xs font-semibold">{children}</span>
    </Link>
  );
}


function QuickRow({
  to,
  icon,
  label,
}: {
  to: string;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <Link
      to={to}
      className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-3 text-sm font-medium hover:bg-accent"
    >
      <span className="flex items-center gap-2">
        {icon}
        {label}
      </span>
      <span className="text-xs text-muted-foreground">Open</span>
    </Link>
  );
}
