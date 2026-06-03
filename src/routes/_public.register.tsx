import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";

import { AppShell } from "@/components/layout/AppShell";
import { Input } from "@/components/forms";
import { Button } from "@/components/common/Button";
import { useAuth } from "@/hooks/useAuth";
import { useTranslate } from "@/hooks/useTranslate";

import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_public/register")({
  head: () => ({ meta: [{ title: "Sign up — Evently" }] }),
  component: RegisterPage,
});

function RegisterPage() {
  const { t } = useTranslate(["common", "auth"]);
  const { signUp, signInWithGoogle } = useAuth();
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null); setInfo(null); setBusy(true);
    try {
      const { needsEmailConfirmation } = await signUp(email, password, {
        first_name: first, last_name: last,
      });
      if (needsEmailConfirmation) setInfo(t("auth:check_email"));
    } catch (err) {
      setError(err instanceof Error ? err.message : t("common:errors.generic"));
    } finally { setBusy(false); }
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-md py-10">
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <h1 className="mb-6 text-2xl font-semibold">{t("auth:create_account")}</h1>
          <Button variant="outline" fullWidth onClick={() => void signInWithGoogle()}>
            {t("auth:continue_with_google")}
          </Button>
          <div className="my-4 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />{t("auth:or")}<span className="h-px flex-1 bg-border" />
          </div>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Input label={t("auth:first_name")} value={first} onChange={(e) => setFirst(e.target.value)} required />
              <Input label={t("auth:last_name")} value={last} onChange={(e) => setLast(e.target.value)} required />
            </div>
            <Input label={t("auth:email")} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <Input label={t("auth:password")} type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
            {error && <p className="text-sm text-destructive">{error}</p>}
            {info && <p className="text-sm text-primary">{info}</p>}
            <Button type="submit" fullWidth isLoading={busy}>{t("auth:sign_up")}</Button>
          </form>
          <p className="mt-6 text-center text-sm text-muted-foreground">
            {t("auth:have_account")}{" "}
            <Link to="/login" className="text-primary hover:underline">{t("auth:sign_in")}</Link>
          </p>
        </div>
      </div>
    </AppShell>
  );
}
