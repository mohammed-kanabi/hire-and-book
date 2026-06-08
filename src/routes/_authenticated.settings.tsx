import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { KeyRound, User as UserIcon, Mail, LogOut, Bell, Shield, Loader2 } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/common/Card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";

import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/lib/supabase";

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
            Manage your account, security, and preferences.
          </p>
        </header>

        <Tabs defaultValue="account" className="w-full">
          <TabsList className="grid h-auto w-full grid-cols-3 rounded-2xl bg-muted p-1">
            <TabsTrigger value="account" className="rounded-xl py-2 text-xs sm:text-sm">
              <UserIcon className="mr-1.5 h-3.5 w-3.5" /> Account
            </TabsTrigger>
            <TabsTrigger value="security" className="rounded-xl py-2 text-xs sm:text-sm">
              <Shield className="mr-1.5 h-3.5 w-3.5" /> Security
            </TabsTrigger>
            <TabsTrigger value="preferences" className="rounded-xl py-2 text-xs sm:text-sm">
              <Bell className="mr-1.5 h-3.5 w-3.5" /> Preferences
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
          </TabsContent>

          <TabsContent value="security" className="mt-4 space-y-4">
            <ChangePasswordSection />
            <ChangeEmailSection currentEmail={user.email ?? ""} />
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

/* ------------------------------ Preferences ------------------------------ */

function PreferencesSection() {
  const [notif, setNotif] = useState(true);
  const [marketing, setMarketing] = useState(false);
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
