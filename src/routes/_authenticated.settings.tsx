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
          <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
          <p className="text-sm text-muted-foreground">
            Manage your account, security, language, and preferences.
          </p>
        </header>

        <Tabs defaultValue="account" className="w-full">
          <TabsList className="grid h-auto w-full grid-cols-4 rounded-2xl bg-muted p-1">
            <TabsTrigger value="account" className="rounded-xl py-2 text-xs sm:text-sm">
              <UserIcon className="mr-1.5 h-3.5 w-3.5" /> Account
            </TabsTrigger>
            <TabsTrigger value="security" className="rounded-xl py-2 text-xs sm:text-sm">
              <Shield className="mr-1.5 h-3.5 w-3.5" /> Security
            </TabsTrigger>
            <TabsTrigger value="appearance" className="rounded-xl py-2 text-xs sm:text-sm">
              <Languages className="mr-1.5 h-3.5 w-3.5" /> Language
            </TabsTrigger>
            <TabsTrigger value="preferences" className="rounded-xl py-2 text-xs sm:text-sm">
              <Bell className="mr-1.5 h-3.5 w-3.5" /> Alerts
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
                  toast.error("Failed to sign out");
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
    toast.success("Profile updated");
    await onSaved();
  };

  return (
    <>
      <Card>
        <h2 className="mb-4 text-base font-semibold">Profile information</h2>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="display_name">Display name</Label>
            <Input
              id="display_name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input id="email" value={user.email ?? ""} disabled className="pl-9" />
            </div>
            <p className="text-xs text-muted-foreground">
              Update your email in the Security tab.
            </p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="phone">Phone</Label>
            <Input
              id="phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 555 000 0000"
              inputMode="tel"
            />
          </div>
          <div className="flex justify-end">
            <Button onClick={save} disabled={saving}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save changes
            </Button>
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="mb-1 text-base font-semibold">Sign out</h2>
        <p className="mb-3 text-sm text-muted-foreground">
          Sign out from this device. You can sign back in any time.
        </p>
        <Button variant="outline" onClick={onSignOut} className="w-full sm:w-auto">
          <LogOut className="mr-2 h-4 w-4" /> Log out
        </Button>
      </Card>
    </>
  );
}

/* -------------------------------- Security ------------------------------- */

function ChangePasswordSection() {
  const [pw, setPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.length < 8) return toast.error("Password must be at least 8 characters");
    if (pw !== confirm) return toast.error("Passwords do not match");
    setSaving(true);
    const { error } = await supabase.auth.updateUser({ password: pw });
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Password updated");
    setPw("");
    setConfirm("");
  };

  return (
    <Card>
      <h2 className="mb-1 text-base font-semibold">Change password</h2>
      <p className="mb-4 text-sm text-muted-foreground">
        Use at least 8 characters. Keep it strong and unique.
      </p>
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="new_pw">New password</Label>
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
          <Label htmlFor="confirm_pw">Confirm new password</Label>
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
            Update password
          </Button>
        </div>
      </form>
    </Card>
  );
}

function ChangeEmailSection({ currentEmail }: { currentEmail: string }) {
  const [email, setEmail] = useState(currentEmail);
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || email === currentEmail) return;
    setSaving(true);
    const { error } = await supabase.auth.updateUser({ email });
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Check your inbox to confirm the new email");
  };

  return (
    <Card>
      <h2 className="mb-1 text-base font-semibold">Email address</h2>
      <p className="mb-4 text-sm text-muted-foreground">
        We'll send a confirmation link to the new address before the change takes effect.
      </p>
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email_change">Email</Label>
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
            Update email
          </Button>
        </div>
      </form>
    </Card>
  );
}

function SessionsSection() {
  const [loading, setLoading] = useState(false);
  const signOutOthers = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signOut({ scope: "others" });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Signed out of all other devices");
  };
  return (
    <Card>
      <h2 className="mb-1 flex items-center gap-2 text-base font-semibold">
        <Smartphone className="h-4 w-4" /> Active sessions
      </h2>
      <p className="mb-4 text-sm text-muted-foreground">
        If you used your account on a shared device, sign out of all other sessions to stay secure.
      </p>
      <Button variant="outline" onClick={signOutOthers} disabled={loading}>
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Sign out of all other devices
      </Button>
    </Card>
  );
}

/* ------------------------------ Appearance ------------------------------- */

const LANGUAGES: { code: SupportedLanguage; label: string; native: string }[] = [
  { code: "en", label: "English", native: "English" },
  { code: "ar", label: "Arabic", native: "العربية" },
  { code: "ckb", label: "Kurdish (Sorani)", native: "کوردی" },
];

function LanguageSection() {
  const { currentLang, changeLanguage } = useTranslate("common");
  return (
    <Card>
      <h2 className="mb-1 text-base font-semibold">Language</h2>
      <p className="mb-4 text-sm text-muted-foreground">
        Choose the language used across the app. Layout adapts for right-to-left scripts automatically.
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
                <div className="text-xs text-muted-foreground">{l.label}</div>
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
  const [notif, setNotif] = useState(true);
  const [marketing, setMarketing] = useState(false);
  const [bookings, setBookings] = useState(true);
  return (
    <Card>
      <h2 className="mb-4 text-base font-semibold">Notifications</h2>
      <div className="space-y-3">
        <ToggleRow
          label="Push notifications"
          description="Booking updates, messages, and reminders"
          checked={notif}
          onChange={setNotif}
        />
        <ToggleRow
          label="Booking emails"
          description="Confirmations, reminders, and changes"
          checked={bookings}
          onChange={setBookings}
        />
        <ToggleRow
          label="Marketing emails"
          description="Tips, offers, and product news"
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
  const [confirmText, setConfirmText] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const deleteFn = useServerFn(deleteMyAccount);

  const onConfirm = async () => {
    if (confirmText !== "DELETE") {
      toast.error("Type DELETE to confirm");
      return;
    }
    setBusy(true);
    try {
      await deleteFn({});
      await supabase.auth.signOut();
      toast.success("Account deleted");
      navigate({ to: "/" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete account");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="border-destructive/40">
      <h2 className="mb-1 flex items-center gap-2 text-base font-semibold text-destructive">
        <AlertTriangle className="h-4 w-4" /> Danger zone
      </h2>
      <p className="mb-4 text-sm text-muted-foreground">
        Permanently delete your account and all related data. This action cannot be undone.
      </p>
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="destructive">
            <Trash2 className="mr-2 h-4 w-4" /> Delete my account
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete your account?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently deletes your profile, bookings, messages, and any vendor
              listing you own. Type <span className="font-mono font-bold">DELETE</span> to confirm.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Input
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder="DELETE"
            className="mt-2"
          />
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setConfirmText("")}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={onConfirm}
              disabled={busy || confirmText !== "DELETE"}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Delete forever
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
