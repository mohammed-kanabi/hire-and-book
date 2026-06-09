import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import {
  KeyRound,
  User as UserIcon,
  Mail,
  LogOut,
  Bell,
  Shield,
  Loader2,
  Languages,
  Trash2,
  Smartphone,
  AlertTriangle,
  Check,
} from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/common/Card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/lib/supabase";
import { useTranslate } from "@/hooks/useTranslate";
import type { SupportedLanguage } from "@/i18n/config";
import { deleteMyAccount } from "@/lib/api/account.functions";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({ meta: [{ title: "Settings — Silav Weddings" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const { t } = useTranslate("common");
  const { user, profile, loading, signOut, refreshProfile } = useAuth();

  if (loading || !user) {
    return (
      <AppShell withSidebar>
        <div className="flex h-64 items-center justify-center">
          <LoadingSpinner />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell withSidebar>
      <div className="mx-auto w-full max-w-2xl space-y-5">
        <header className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">{t("settings_page.title")}</h1>
          <p className="text-sm text-muted-foreground">
            {t("settings_page.subtitle")}
          </p>
        </header>

        <Tabs defaultValue="account" className="w-full">
          <TabsList className="grid h-auto w-full grid-cols-4 rounded-2xl bg-muted p-1">
            <TabsTrigger value="account" className="rounded-xl py-2 text-xs sm:text-sm">
              <UserIcon className="mr-1.5 h-3.5 w-3.5" /> {t("settings_page.tabs.account")}
            </TabsTrigger>
            <TabsTrigger value="security" className="rounded-xl py-2 text-xs sm:text-sm">
              <Shield className="mr-1.5 h-3.5 w-3.5" /> {t("settings_page.tabs.security")}
            </TabsTrigger>
            <TabsTrigger value="appearance" className="rounded-xl py-2 text-xs sm:text-sm">
              <Languages className="mr-1.5 h-3.5 w-3.5" /> {t("settings_page.tabs.language")}
            </TabsTrigger>
            <TabsTrigger value="preferences" className="rounded-xl py-2 text-xs sm:text-sm">
              <Bell className="mr-1.5 h-3.5 w-3.5" /> {t("settings_page.tabs.alerts")}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="account" className="mt-4 space-y-4">
            <AccountSection
              user={user}
              profile={profile}
              onSaved={refreshProfile}
              onSignOut={async () => {
                try {
                  await signOut();
                } catch {
                  toast.error(t("settings_page.toast_sign_out_failed"));
                }
              }}
            />
            <DangerZone />
          </TabsContent>

          <TabsContent value="security" className="mt-4 space-y-4">
            <ChangePasswordSection />
            <ChangeEmailSection currentEmail={user.email ?? ""} />
            <SessionsSection />
          </TabsContent>

          <TabsContent value="appearance" className="mt-4 space-y-4">
            <LanguageSection />
          </TabsContent>

          <TabsContent value="preferences" className="mt-4 space-y-4">
            <PreferencesSection />
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}

/* -------------------------------- Account -------------------------------- */

function AccountSection({
  user,
  profile,
  onSaved,
  onSignOut,
}: {
  user: { id: string; email?: string | null };
  profile: any;
  onSaved: () => Promise<void> | void;
  onSignOut: () => void;
}) {
  const { t } = useTranslate("common");
  const [name, setName] = useState<string>(profile?.display_name ?? "");
  const [phone, setPhone] = useState<string>(profile?.phone ?? "");
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({ display_name: name.trim() || null, phone: phone.trim() || null } as any)
      .eq("id", user.id);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success(t("settings_page.toast_profile_updated"));
    await onSaved();
  };

  return (
    <>
      <Card>
        <h2 className="mb-4 text-base font-semibold">{t("settings_page.profile_info")}</h2>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="display_name">{t("settings_page.display_name")}</Label>
            <Input
              id="display_name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("settings_page.display_name_placeholder")}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="email">{t("settings_page.email")}</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input id="email" value={user.email ?? ""} disabled className="pl-9" />
            </div>
            <p className="text-xs text-muted-foreground">
              {t("settings_page.email_in_security")}
            </p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="phone">{t("settings_page.phone")}</Label>
            <Input
              id="phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={t("settings_page.phone_placeholder")}
              inputMode="tel"
            />
          </div>
          <div className="flex justify-end">
            <Button onClick={save} disabled={saving}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t("settings_page.save_changes")}
            </Button>
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="mb-1 text-base font-semibold">{t("settings_page.sign_out_title")}</h2>
        <p className="mb-3 text-sm text-muted-foreground">
          {t("settings_page.sign_out_desc")}
        </p>
        <Button variant="outline" onClick={onSignOut} className="w-full sm:w-auto">
          <LogOut className="mr-2 h-4 w-4" /> {t("settings_page.log_out")}
        </Button>
      </Card>
    </>
  );
}

/* -------------------------------- Security ------------------------------- */

function ChangePasswordSection() {
  const { t } = useTranslate("common");
  const [pw, setPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.length < 8) return toast.error(t("settings_page.toast_password_short"));
    if (pw !== confirm) return toast.error(t("settings_page.toast_password_mismatch"));
    setSaving(true);
    const { error } = await supabase.auth.updateUser({ password: pw });
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success(t("settings_page.toast_password_updated"));
    setPw("");
    setConfirm("");
  };

  return (
    <Card>
      <h2 className="mb-1 text-base font-semibold">{t("settings_page.change_password")}</h2>
      <p className="mb-4 text-sm text-muted-foreground">
        {t("settings_page.password_hint")}
      </p>
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="new_pw">{t("settings_page.new_password")}</Label>
          <div className="relative">
            <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="new_pw"
              type="password"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              placeholder="••••••••"
              className="pl-9"
              autoComplete="new-password"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="confirm_pw">{t("settings_page.confirm_password")}</Label>
          <Input
            id="confirm_pw"
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="••••••••"
            autoComplete="new-password"
          />
        </div>
        <div className="flex justify-end">
          <Button type="submit" disabled={saving}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {t("settings_page.update_password")}
          </Button>
        </div>
      </form>
    </Card>
  );
}

function ChangeEmailSection({ currentEmail }: { currentEmail: string }) {
  const { t } = useTranslate("common");
  const [email, setEmail] = useState(currentEmail);
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || email === currentEmail) return;
    setSaving(true);
    const { error } = await supabase.auth.updateUser({ email });
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success(t("settings_page.toast_email_sent"));
  };

  return (
    <Card>
      <h2 className="mb-1 text-base font-semibold">{t("settings_page.email_address")}</h2>
      <p className="mb-4 text-sm text-muted-foreground">
        {t("settings_page.email_change_hint")}
      </p>
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email_change">{t("settings_page.email")}</Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="email_change"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-9"
              autoComplete="email"
            />
          </div>
        </div>
        <div className="flex justify-end">
          <Button type="submit" disabled={saving || email === currentEmail}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {t("settings_page.update_email")}
          </Button>
        </div>
      </form>
    </Card>
  );
}

function SessionsSection() {
  const { t } = useTranslate("common");
  const [loading, setLoading] = useState(false);
  const signOutOthers = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signOut({ scope: "others" });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success(t("settings_page.toast_signed_out_others"));
  };
  return (
    <Card>
      <h2 className="mb-1 flex items-center gap-2 text-base font-semibold">
        <Smartphone className="h-4 w-4" /> {t("settings_page.active_sessions")}
      </h2>
      <p className="mb-4 text-sm text-muted-foreground">
        {t("settings_page.sessions_hint")}
      </p>
      <Button variant="outline" onClick={signOutOthers} disabled={loading}>
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {t("settings_page.sign_out_others")}
      </Button>
    </Card>
  );
}

/* ------------------------------ Appearance ------------------------------- */

function LanguageSection() {
  const { t, currentLang, changeLanguage } = useTranslate("common");
  const LANGUAGES: { code: SupportedLanguage; labelKey: "lang_en" | "lang_ar" | "lang_ckb"; native: string }[] = [
    { code: "en", labelKey: "lang_en", native: "English" },
    { code: "ar", labelKey: "lang_ar", native: "العربية" },
    { code: "ckb", labelKey: "lang_ckb", native: "کوردی" },
  ];
  return (
    <Card>
      <h2 className="mb-1 text-base font-semibold">{t("settings_page.language_title")}</h2>
      <p className="mb-4 text-sm text-muted-foreground">
        {t("settings_page.language_hint")}
      </p>
      <div className="space-y-2">
        {LANGUAGES.map((l) => {
          const active = l.code === currentLang;
          return (
            <button
              key={l.code}
              type="button"
              onClick={() => void changeLanguage(l.code)}
              className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition ${
                active
                  ? "border-primary bg-primary/5"
                  : "border-border bg-card hover:bg-muted/40"
              }`}
            >
              <div>
                <div className="text-sm font-semibold">{l.native}</div>
                <div className="text-xs text-muted-foreground">{t(`settings_page.${l.labelKey}`)}</div>
              </div>
              {active && <Check className="h-4 w-4 text-primary" />}
            </button>
          );
        })}
      </div>
    </Card>
  );
}

/* ------------------------------ Preferences ------------------------------ */

function PreferencesSection() {
  const { t } = useTranslate("common");
  const [notif, setNotif] = useState(true);
  const [marketing, setMarketing] = useState(false);
  const [bookings, setBookings] = useState(true);
  return (
    <Card>
      <h2 className="mb-4 text-base font-semibold">{t("settings_page.notifications")}</h2>
      <div className="space-y-3">
        <ToggleRow
          label={t("settings_page.notif_push")}
          description={t("settings_page.notif_push_desc")}
          checked={notif}
          onChange={setNotif}
        />
        <ToggleRow
          label={t("settings_page.notif_booking")}
          description={t("settings_page.notif_booking_desc")}
          checked={bookings}
          onChange={setBookings}
        />
        <ToggleRow
          label={t("settings_page.notif_marketing")}
          description={t("settings_page.notif_marketing_desc")}
          checked={marketing}
          onChange={setMarketing}
        />
      </div>
    </Card>
  );
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-border/60 p-3 hover:bg-muted/40">
      <div className="min-w-0">
        <div className="text-sm font-medium">{label}</div>
        {description && (
          <div className="mt-0.5 text-xs text-muted-foreground">{description}</div>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked ? "bg-primary" : "bg-muted-foreground/30"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-background shadow transition ${
            checked ? "translate-x-5" : ""
          }`}
        />
      </button>
    </label>
  );
}

/* ------------------------------ Danger zone ------------------------------ */

function DangerZone() {
  const { t } = useTranslate("common");
  const [confirmText, setConfirmText] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const deleteFn = useServerFn(deleteMyAccount);

  const onConfirm = async () => {
    if (confirmText !== "DELETE") {
      toast.error(t("settings_page.toast_type_delete"));
      return;
    }
    setBusy(true);
    try {
      await deleteFn({});
      await supabase.auth.signOut();
      toast.success(t("settings_page.toast_account_deleted"));
      navigate({ to: "/" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("settings_page.toast_delete_failed"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="border-destructive/40">
      <h2 className="mb-1 flex items-center gap-2 text-base font-semibold text-destructive">
        <AlertTriangle className="h-4 w-4" /> {t("settings_page.danger_zone")}
      </h2>
      <p className="mb-4 text-sm text-muted-foreground">
        {t("settings_page.danger_desc")}
      </p>
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="destructive">
            <Trash2 className="mr-2 h-4 w-4" /> {t("settings_page.delete_account")}
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("settings_page.delete_dialog_title")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("settings_page.delete_dialog_desc")} {t("settings_page.delete_dialog_confirm_hint")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Input
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder={t("settings_page.delete_placeholder")}
            className="mt-2"
          />
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setConfirmText("")}>
              {t("settings_page.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={onConfirm}
              disabled={busy || confirmText !== "DELETE"}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t("settings_page.delete_forever")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
