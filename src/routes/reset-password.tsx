import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { AppShell } from "@/components/layout/AppShell";
import { Input } from "@/components/forms";
import { Button } from "@/components/common/Button";
import { useAuth } from "@/hooks/useAuth";
import { useTranslate } from "@/hooks/useTranslate";

export const Route = createFileRoute("/reset-password")({
  ssr: false,
  head: () => ({ meta: [{ title: "Reset password — Evently" }] }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const { t } = useTranslate(["common", "auth"]);
  const { updatePassword } = useAuth();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null); setInfo(null);
    try {
      await updatePassword(password);
      setInfo(t("auth:password_updated"));
      setPassword("");
    } catch (err) {
      setError(err instanceof Error ? err.message : t("common:errors.generic"));
    } finally { setBusy(false); }
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-md py-10">
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <h1 className="mb-6 text-2xl font-semibold">{t("auth:update_password")}</h1>
          <form onSubmit={onSubmit} className="space-y-4">
            <Input label={t("auth:password")} type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} />
            {error && <p className="text-sm text-destructive">{error}</p>}
            {info && <p className="text-sm text-primary">{info}</p>}
            <Button type="submit" fullWidth isLoading={busy}>{t("auth:update_password")}</Button>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
