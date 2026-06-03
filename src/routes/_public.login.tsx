import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";

import { AppShell } from "@/components/layout/AppShell";
import { Input } from "@/components/forms";
import { Button } from "@/components/common/Button";
import { useAuth } from "@/hooks/useAuth";
import { useTranslate } from "@/hooks/useTranslate";

import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_public/login")({
  head: () => ({ meta: [{ title: "Sign in — Evently" }] }),
  component: LoginPage,
});

function LoginPage() {
  const { t } = useTranslate(["common", "auth"]);
  const { signIn, signInWithGoogle } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await signIn(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("auth:validation.email_invalid"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-md py-10">
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <h1 className="mb-6 text-2xl font-semibold">{t("auth:welcome_back")}</h1>
          <Button variant="outline" fullWidth onClick={() => void signInWithGoogle()}>
            {t("auth:continue_with_google")}
          </Button>
          <div className="my-4 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />{t("auth:or")}<span className="h-px flex-1 bg-border" />
          </div>
          <form onSubmit={onSubmit} className="space-y-4">
            <Input label={t("auth:email")} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            <Input label={t("auth:password")} type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" fullWidth isLoading={busy}>{t("auth:sign_in")}</Button>
          </form>
          <div className="mt-6 space-y-2 text-center text-sm text-muted-foreground">
            <Link to="/forgot-password" className="text-primary hover:underline block">
              {t("auth:forgot_password")}
            </Link>
            <div>
              {t("auth:no_account")}{" "}
              <Link to="/register" className="text-primary hover:underline">{t("auth:sign_up")}</Link>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
