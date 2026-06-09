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
  FileText,
  LifeBuoy,
  Settings as SettingsIcon,
  Pencil,
  ChevronRight,
  X,
  Sparkles,
} from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/common/Card";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { ImageUploader } from "@/components/common/ImageUploader";

import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/lib/supabase";
import { vendorsApi } from "@/services/api/vendors.api";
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
      <div className="space-y-6 pb-4">
        <ProfileHero
          user={user}
          profile={profile}
          role={role}
          onSignOut={async () => {
            try {
              await signOut();
            } catch {
              toast.error(t("profile_page.sign_out_failed"));
            }
          }}
          onSaved={refreshProfile}
        />

        {role === "admin" && <AdminPanelLink />}
        {role === "vendor" && <VendorTabs userId={user.id} />}
        <CustomerTabs userId={user.id} />
      </div>
    </AppShell>
  );
}

/* ---------------------- Hero with gradient backdrop --------------------- */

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
  const { t } = useTranslate("common");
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
    <div className="relative overflow-hidden rounded-3xl border border-border/60 bg-card shadow-sm">
      {/* Decorative gradient backdrop */}
      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-br from-primary/25 via-primary/10 to-accent/40" />
      <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-primary/20 blur-3xl" />
      <div className="absolute -left-12 top-6 h-32 w-32 rounded-full bg-accent/40 blur-3xl" />

      <div className="relative px-5 pb-5 pt-6">
        {/* Top row: role badge */}
        <div className="flex items-center justify-start">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-background/70 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-primary shadow-sm ring-1 ring-border/60 backdrop-blur">
            <ShieldCheck className="h-3 w-3" /> {roleLabel}
          </span>
        </div>

        {/* Avatar centered */}
        <div className="mt-6 flex flex-col items-center text-center">
          <div className="relative">
            <div className="h-28 w-28 overflow-hidden rounded-full bg-background p-1 shadow-xl ring-4 ring-background">
              <div className="h-full w-full overflow-hidden rounded-full ring-1 ring-border/60">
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
          </div>

          {/* Name */}
          {editing ? (
            <div className="mt-4 flex w-full max-w-sm flex-col items-stretch gap-2">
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
                  className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm disabled:opacity-50"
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
                  className="inline-flex h-10 items-center justify-center gap-1 rounded-xl border border-border bg-background px-3 text-sm font-medium text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                  {t("profile_page.cancel")}
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-4 flex items-center gap-2">
              <h1 className="truncate text-xl font-bold tracking-tight text-foreground">
                {displayName}
              </h1>
              <button
                type="button"
                onClick={() => setEditing(true)}
                aria-label={t("profile_page.edit")}
                className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-background text-primary shadow-sm ring-1 ring-border/60 hover:bg-primary hover:text-primary-foreground"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <p className="mt-1.5 flex items-center justify-center gap-1.5 text-sm text-muted-foreground">
            <Mail className="h-3.5 w-3.5" />
            <span className="truncate">{user.email}</span>
          </p>

          {/* Log out — old-style pill under profile */}
          <button
            type="button"
            onClick={onSignOut}
            aria-label={t("profile_page.log_out")}
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-background px-5 text-sm font-medium text-foreground shadow-sm ring-1 ring-border/70 transition hover:bg-background/80 hover:shadow"
          >
            <LogOut className="h-4 w-4" />
            <span>{t("profile_page.log_out")}</span>
          </button>
        </div>
      </div>
    </div>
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
    <div className="group h-full rounded-2xl border border-border/60 bg-card p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
      <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${tone}`}>
        {icon}
      </span>
      <p className="mt-3 text-2xl font-bold leading-none text-foreground">{value}</p>
      <p className="mt-1 text-xs font-medium text-muted-foreground">{label}</p>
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
      <h3 className="px-1 text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
        {title}
      </h3>
      <div className="overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm divide-y divide-border/60">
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
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3">
        <Stat
          icon={<CalendarCheck className="h-4 w-4" />}
          label={t("profile_page.stats.my_bookings")}
          value={counts.data?.bookings ?? 0}
          to="/bookings"
        />
        <Stat
          icon={<Heart className="h-4 w-4" />}
          iconTone="rose"
          label={t("profile_page.stats.saved_vendors")}
          value={counts.data?.saved ?? 0}
          to="/saved"
        />
      </div>

      <Section title={t("profile_page.menu")}>
        <QuickRow to="/bookings" icon={<CalendarCheck className="h-4 w-4" />} label={t("profile_page.links.bookings")} />
        <QuickRow to="/saved" icon={<Heart className="h-4 w-4" />} iconTone="rose" label={t("profile_page.links.saved_vendors")} />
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
          className="mt-3 inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"
        >
          {t("profile_page.vendor.create_profile")}
        </Link>
      </Card>
    );
  }

  const portfolio = portfolioQ.data ?? [];
  const services = servicesQ.data ?? [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3">
        <Stat
          icon={<Briefcase className="h-4 w-4" />}
          label={t("profile_page.stats.portfolio_items")}
          value={portfolio.length}
        />
        <Stat
          icon={<Award className="h-4 w-4" />}
          iconTone="amber"
          label={t("profile_page.stats.services")}
          value={services.length}
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-border/60 bg-gradient-to-br from-primary/10 via-card to-accent/20 p-5 shadow-sm">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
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
              className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground shadow-sm hover:opacity-90"
            >
              {t("profile_page.vendor.view_public")}
              <ChevronRight className="h-3.5 w-3.5" />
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
    <div className="space-y-3">
      <Link
        to="/admin"
        className="group relative flex items-center gap-3 overflow-hidden rounded-2xl border border-primary/40 bg-gradient-to-br from-primary via-primary to-primary/80 px-5 py-4 text-primary-foreground shadow-lg shadow-primary/20 transition hover:shadow-xl"
      >
        <span className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/10 blur-2xl" />
        <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
          <Sparkles className="h-5 w-5" />
        </span>
        <span className="relative flex-1">
          <span className="block text-sm font-bold">{t("profile_page.admin.go_to_panel")}</span>
        </span>
        <ChevronRight className="relative h-5 w-5 transition group-hover:translate-x-1" />
      </Link>
      <Section title={t("profile_page.menu")}>
        <QuickRow to="/admin/support" icon={<LifeBuoy className="h-4 w-4" />} label={t("profile_page.admin.support_inbox")} />
      </Section>
    </div>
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
      className="group flex items-center gap-3 bg-card px-4 py-3.5 text-sm font-medium transition hover:bg-accent/40"
    >
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${tone}`}>
        {icon}
      </span>
      <span className="flex-1 truncate text-foreground">{label}</span>
      {badge && badge > 0 ? (
        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 text-[10px] font-bold leading-none text-white">
          {badge > 9 ? "9+" : badge}
        </span>
      ) : null}
      <ChevronRight className="h-4 w-4 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-foreground" />
    </Link>
  );
}
