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
  Camera,
  FileText,
  LifeBuoy,
  Settings as SettingsIcon,
  Pencil,
  ChevronRight,
  X,
  Wallet,
} from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/common/Card";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { ImageUploader } from "@/components/common/ImageUploader";

import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/lib/supabase";
import { vendorsApi } from "@/features/vendors";
import { useUnreadMessagesCount } from "@/hooks/useUnreadCounts";
import { useTranslate } from "@/hooks/useTranslate";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({ meta: [{ title: "Profile — Silav Weddings" }] }),
  component: ProfilePage,
});

function ProfilePage() {
  const { user, profile, loading, signOut, refreshProfile } = useAuth();
  const { t } = useTranslate("common");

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
      <div className="space-y-5 pb-6">
        <IdentityCard user={user} profile={profile} role={role} onSaved={refreshProfile} />

        {role === "admin" && <AdminPanelLink />}
        {role === "vendor" && <VendorTabs userId={user.id} />}
        <CustomerTabs userId={user.id} />

        <SignOutCard
          onSignOut={async () => {
            try {
              await signOut();
            } catch {
              toast.error(t("profile_page.sign_out_failed"));
            }
          }}
        />
      </div>
    </AppShell>
  );
}

/* ------------------- Identity card with gradient banner ------------------ */

function IdentityCard({
  user,
  profile,
  role,
  onSaved,
}: {
  user: { id: string; email?: string | null };
  profile: any;
  role: "customer" | "vendor" | "admin";
  onSaved: () => Promise<void> | void;
}) {
  const { t } = useTranslate("common");
  const emailName = user.email?.split("@")[0] ?? "";
  // Never show the raw email as the display name (some profiles default to it).
  const storedName = profile?.display_name === user.email ? "" : profile?.display_name;
  const initialName =
    storedName ||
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
  const roleLabel =
    role === "admin"
      ? t("profile_page.role_admin")
      : role === "vendor"
        ? t("profile_page.role_vendor")
        : t("profile_page.role_customer");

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
    if (ok) toast.success(url ? t("profile_page.photo_updated") : t("profile_page.photo_removed"));
  };

  const handleNameSave = async () => {
    const ok = await save({ display_name: name.trim() || null });
    if (ok) {
      toast.success(t("profile_page.name_updated"));
      setEditing(false);
    }
  };

  return (
    <section className="relative overflow-hidden rounded-[1.75rem] border border-border/60 bg-card shadow-sm">
      {/* Gradient banner */}
      <div className="relative h-24 overflow-hidden bg-gradient-brand">
        <div className="pointer-events-none absolute -end-10 -top-12 h-36 w-36 rounded-full bg-white/20 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-10 -start-8 h-28 w-28 rounded-full bg-fuchsia-300/30 blur-2xl" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.08] mix-blend-overlay [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:18px_18px]" />
        <span className="absolute end-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white ring-1 ring-white/30 backdrop-blur-md">
          <ShieldCheck className="h-3 w-3" /> {roleLabel}
        </span>
      </div>

      <div className="relative px-5 pb-6">
        {/* Avatar overlapping the banner */}
        <div className="-mt-12 flex justify-center">
          <div className="relative">
            <div className="h-24 w-24 overflow-hidden rounded-full bg-card p-1 shadow-xl ring-1 ring-border/60">
              <div className="h-full w-full overflow-hidden rounded-full [&_button_span]:hidden">
                <ImageUploader
                  value={avatar}
                  onChange={handleAvatarChange}
                  bucket="avatars"
                  folder={user.id}
                  aspect="square"
                  compact
                />
              </div>
            </div>
            <span
              aria-hidden
              className="pointer-events-none absolute -bottom-0.5 -end-0.5 flex h-7 w-7 items-center justify-center rounded-full bg-gradient-brand text-white shadow-md ring-2 ring-card"
            >
              <Camera className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>

        <div className="mt-3 flex flex-col items-center text-center">
          {editing ? (
            <div className="flex w-full max-w-sm flex-col items-stretch gap-2">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("profile_page.your_name")}
                autoFocus
                className="h-11 w-full rounded-xl border border-input bg-background px-4 text-center text-base font-medium outline-none focus:border-primary"
              />
              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={handleNameSave}
                  disabled={saving}
                  className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-brand px-4 text-sm font-semibold text-primary-foreground shadow-sm disabled:opacity-50"
                >
                  <Save className="h-4 w-4" />
                  {saving ? "…" : t("profile_page.save")}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(false);
                    setName(initialName);
                  }}
                  className="inline-flex h-10 items-center justify-center gap-1 rounded-full border border-border bg-background px-4 text-sm font-medium text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                  {t("profile_page.cancel")}
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="group inline-flex max-w-full items-center gap-2"
              aria-label={t("profile_page.edit")}
            >
              <h1 className="truncate text-xl font-bold tracking-tight text-foreground">
                {displayName}
              </h1>
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground transition group-hover:bg-primary group-hover:text-primary-foreground">
                <Pencil className="h-3 w-3" />
              </span>
            </button>
          )}

          <p className="mt-1.5 flex max-w-full items-center justify-center gap-1.5 text-sm text-muted-foreground">
            <Mail className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{user.email}</span>
          </p>
        </div>
      </div>
    </section>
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
      ? "bg-rose-500/15 text-rose-600"
      : iconTone === "amber"
        ? "bg-amber-500/15 text-amber-600"
        : "bg-primary/15 text-primary";
  const body = (
    <div className="group relative h-full overflow-hidden rounded-3xl border border-border/60 bg-card p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
      <div className="flex items-start justify-between">
        <span className={`flex h-10 w-10 items-center justify-center rounded-2xl ${tone}`}>
          {icon}
        </span>
        {to && (
          <ChevronRight className="h-4 w-4 text-muted-foreground/50 transition group-hover:translate-x-0.5 group-hover:text-primary rtl:rotate-180" />
        )}
      </div>
      <p className="mt-3 text-3xl font-bold leading-none tracking-tight text-foreground">{value}</p>
      <p className="mt-1.5 text-xs font-medium text-muted-foreground">{label}</p>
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

/* ------------------------------ Section --------------------------------- */

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <h3 className="px-2 text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
        {title}
      </h3>
      <div className="overflow-hidden rounded-3xl border border-border/60 bg-card shadow-sm divide-y divide-border/50">
        {children}
      </div>
    </div>
  );
}

/* --------------------------- Customer tabs ------------------------------ */

function CustomerTabs({ userId }: { userId: string }) {
  const { t } = useTranslate("common");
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
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <Stat
          icon={<CalendarCheck className="h-[18px] w-[18px]" />}
          label={t("profile_page.stats.my_bookings")}
          value={counts.data?.bookings ?? 0}
          to="/bookings"
        />
        <Stat
          icon={<Heart className="h-[18px] w-[18px]" />}
          iconTone="rose"
          label={t("profile_page.stats.saved_vendors")}
          value={counts.data?.saved ?? 0}
          to="/saved"
        />
      </div>

      <Section title={t("profile_page.menu")}>
        <QuickRow to="/bookings" icon={<CalendarCheck className="h-4 w-4" />} label={t("profile_page.links.bookings")} />
        <QuickRow to="/saved" icon={<Heart className="h-4 w-4" />} iconTone="rose" label={t("profile_page.links.saved_vendors")} />
        <QuickRow to="/budget" icon={<Wallet className="h-4 w-4" />} iconTone="amber" label="Wedding budget" />
        <QuickRow to="/messages" icon={<MessageCircle className="h-4 w-4" />} label={t("profile_page.links.messages")} badge={unread} />
        <QuickRow to="/support" icon={<LifeBuoy className="h-4 w-4" />} label={t("profile_page.links.support")} />
        <QuickRow to="/vendor/register" icon={<Briefcase className="h-4 w-4" />} iconTone="amber" label={t("profile_page.links.become_vendor")} />
        <QuickRow to="/settings" icon={<SettingsIcon className="h-4 w-4" />} label={t("profile_page.links.settings")} />
      </Section>
    </div>
  );
}

/* ----------------------------- Vendor tabs ------------------------------ */

function VendorTabs({ userId }: { userId: string }) {
  const { t } = useTranslate("common");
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

  if (!vendor) {
    return (
      <Card className="text-center">
        <Store className="mx-auto h-10 w-10 text-primary" />
        <h3 className="mt-2 text-base font-semibold">{t("profile_page.vendor.no_profile_title")}</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("profile_page.vendor.no_profile_desc")}
        </p>
        <Link
          to="/vendor/register"
          className="mt-3 inline-flex h-10 items-center gap-2 rounded-full bg-gradient-brand px-5 text-sm font-semibold text-primary-foreground"
        >
          {t("profile_page.vendor.create_profile")}
        </Link>
      </Card>
    );
  }

  const portfolio = portfolioQ.data ?? [];
  const services = servicesQ.data ?? [];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <Stat
          icon={<Briefcase className="h-[18px] w-[18px]" />}
          label={t("profile_page.stats.portfolio_items")}
          value={portfolio.length}
        />
        <Stat
          icon={<Award className="h-[18px] w-[18px]" />}
          iconTone="amber"
          label={t("profile_page.stats.services")}
          value={services.length}
        />
      </div>

      <div className="overflow-hidden rounded-3xl border border-border/60 bg-gradient-to-br from-primary/10 via-card to-accent/20 p-5 shadow-sm">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-primary">
            <Store className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-sm font-bold text-foreground">{vendor.business_name}</h3>
            <p className="mt-0.5 text-xs capitalize text-muted-foreground">
              {vendor.business_type} · {t("profile_page.vendor.status")}: {vendor.verification_status}
            </p>
            <Link
              to="/vendors/$vendorId"
              params={{ vendorId: vendor.id }}
              className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-sm hover:opacity-90"
            >
              {t("profile_page.vendor.view_public")}
              <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
            </Link>
          </div>
        </div>
      </div>

      <Section title={t("profile_page.vendor.tools")}>
        <QuickRow to="/vendor/manage" search={{ tab: "details" }} icon={<Briefcase className="h-4 w-4" />} label={t("profile_page.links.manage_listing")} />
        <QuickRow to="/vendor/manage" search={{ tab: "portfolio" }} icon={<Award className="h-4 w-4" />} iconTone="amber" label={t("profile_page.links.photos_portfolio")} />
        <QuickRow to="/vendor/manage" search={{ tab: "services" }} icon={<FileText className="h-4 w-4" />} label={t("profile_page.links.services_pricing")} />
      </Section>
    </div>
  );
}

/* ------------------------------ Admin panel ----------------------------- */

function AdminPanelLink() {
  const { t } = useTranslate("common");
  return (
    <Link
      to="/admin"
      className="group relative flex items-center gap-3 overflow-hidden rounded-3xl bg-gradient-brand px-5 py-4 text-primary-foreground shadow-lg shadow-primary/25 transition hover:shadow-xl active:scale-[0.99]"
    >
      <span className="pointer-events-none absolute -end-6 -top-6 h-24 w-24 rounded-full bg-white/15 blur-2xl" />
      <span className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
        <ShieldCheck className="h-5 w-5" />
      </span>
      <span className="relative flex-1 text-sm font-bold">{t("profile_page.admin.go_to_panel")}</span>
      <ChevronRight className="relative h-5 w-5 transition group-hover:translate-x-1 rtl:rotate-180" />
    </Link>
  );
}

/* ------------------------------ Sign out -------------------------------- */

function SignOutCard({ onSignOut }: { onSignOut: () => void }) {
  const { t } = useTranslate("common");
  return (
    <button
      type="button"
      onClick={onSignOut}
      className="flex w-full items-center gap-3 rounded-3xl border border-destructive/20 bg-destructive/5 px-4 py-3.5 text-sm font-semibold text-destructive transition hover:bg-destructive/10 active:scale-[0.99]"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-destructive/10">
        <LogOut className="h-4 w-4" />
      </span>
      <span className="flex-1 text-start">{t("profile_page.log_out")}</span>
      <ChevronRight className="h-4 w-4 opacity-50 rtl:rotate-180" />
    </button>
  );
}

/* --------------------------- Small components --------------------------- */

function QuickRow({
  to,
  icon,
  iconTone = "primary",
  label,
  badge,
  search,
}: {
  to: string;
  icon: React.ReactNode;
  iconTone?: "primary" | "rose" | "amber";
  label: string;
  badge?: number;
  search?: Record<string, string>;
}) {
  const tone =
    iconTone === "rose"
      ? "bg-rose-500/15 text-rose-600"
      : iconTone === "amber"
        ? "bg-amber-500/15 text-amber-600"
        : "bg-primary/15 text-primary";
  return (
    <Link
      to={to}
      search={search}
      className="group flex items-center gap-3 bg-card px-4 py-3.5 text-sm font-medium transition hover:bg-accent/40 active:bg-accent/60"
    >
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl ${tone}`}>
        {icon}
      </span>
      <span className="flex-1 truncate text-foreground">{label}</span>
      {badge && badge > 0 ? (
        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 text-[10px] font-bold leading-none text-white">
          {badge > 9 ? "9+" : badge}
        </span>
      ) : null}
      <ChevronRight className="h-4 w-4 text-muted-foreground/60 transition group-hover:translate-x-0.5 group-hover:text-foreground rtl:rotate-180" />
    </Link>
  );
}
