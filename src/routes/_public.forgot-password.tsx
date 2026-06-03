import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";

import { AppShell } from "@/components/layout/AppShell";
import { Input } from "@/components/forms";
import { Button } from "@/components/common/Button";
import { useAuth } from "@/hooks/useAuth";
import { useTranslate } from "@/hooks/useTranslate";

import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_public/forgot-password")({
  head: () => ({ meta: [{ title: "Forgot password — Evently" }] }),
  component: ForgotPage,
});

function ForgotPage() {
  const { t } = useTranslate(["common", "auth"]);
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null); setInfo(null); setBusy(true);
    try {
      await resetPassword(email);
      setInfo(t("auth:reset_sent"));
    } catch (err) {
      setError(err instanceof Error ? err.message : t("common:errors.generic"));
    } finally { setBusy(false); }
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-md py-10">
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <h1 className="mb-6 text-2xl font-semibold">{t("auth:reset_password")}</h1>
          <form onSubmit={onSubmit} className="space-y-4">
            <Input label={t("auth:email")} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            {error && <p className="text-sm text-destructive">{error}</p>}
            {info && <p className="text-sm text-primary">{info}</p>}
            <Button type="submit" fullWidth isLoading={busy}>{t("auth:send_reset_link")}</Button>
          </form>
          <p className="mt-6 text-center text-sm text-muted-foreground">
            <Link to="/login" className="text-primary hover:underline">{t("auth:sign_in")}</Link>
          </p>
        </div>
      </div>
    </AppShell>
  );
}
