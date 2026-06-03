import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { AppShell } from "@/components/layout/AppShell";
import { useAuth } from "@/hooks/useAuth";

type Mode = "sign_in" | "sign_up" | "forgot";

export const Route = createFileRoute("/_public/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — Evently" },
      {
        name: "description",
        content: "Sign in or create your Evently account.",
      },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { t } = useTranslation();
  const { signIn, signUp, signInWithGoogle, resetPassword } = useAuth();
  const [mode, setMode] = useState<Mode>("sign_in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      if (mode === "sign_in") {
        await signIn(email, password);
      } else if (mode === "sign_up") {
        const { needsEmailConfirmation } = await signUp(email, password, {
          first_name: firstName,
          last_name: lastName,
        });
        if (needsEmailConfirmation) setInfo(t("auth.check_email"));
      } else {
        await resetPassword(email);
        setInfo(t("auth.reset_sent"));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t("auth.error_generic"));
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogle() {
    setError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("auth.error_generic"));
    }
  }

  const title =
    mode === "sign_in"
      ? t("auth.sign_in_title")
      : mode === "sign_up"
        ? t("auth.sign_up_title")
        : t("auth.forgot_title");

  return (
    <AppShell>
      <div className="mx-auto max-w-md">
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <h1 className="mb-6 text-2xl font-semibold">{title}</h1>

          {mode !== "forgot" && (
            <>
              <button
                type="button"
                onClick={() => void handleGoogle()}
                className="mb-4 w-full rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium hover:bg-accent"
              >
                {t("auth.continue_with_google")}
              </button>
              <div className="mb-4 flex items-center gap-3 text-xs text-muted-foreground">
                <span className="h-px flex-1 bg-border" />
                {t("auth.or")}
                <span className="h-px flex-1 bg-border" />
              </div>
            </>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "sign_up" && (
              <div className="grid grid-cols-2 gap-3">
                <Field
                  label={t("auth.first_name")}
                  value={firstName}
                  onChange={setFirstName}
                />
                <Field
                  label={t("auth.last_name")}
                  value={lastName}
                  onChange={setLastName}
                />
              </div>
            )}
            <Field
              label={t("auth.email")}
              type="email"
              value={email}
              onChange={setEmail}
              required
            />
            {mode !== "forgot" && (
              <Field
                label={t("auth.password")}
                type="password"
                value={password}
                onChange={setPassword}
                required
              />
            )}

            {error && <p className="text-sm text-destructive">{error}</p>}
            {info && <p className="text-sm text-primary">{info}</p>}

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60"
            >
              {busy
                ? t("common.loading")
                : mode === "sign_in"
                  ? t("auth.submit_sign_in")
                  : mode === "sign_up"
                    ? t("auth.submit_sign_up")
                    : t("auth.submit_forgot")}
            </button>
          </form>

          <div className="mt-6 space-y-2 text-center text-sm text-muted-foreground">
            {mode === "sign_in" && (
              <>
                <button
                  type="button"
                  onClick={() => setMode("forgot")}
                  className="text-primary hover:underline"
                >
                  {t("auth.forgot_password")}
                </button>
                <div>
                  {t("auth.no_account")}{" "}
                  <button
                    type="button"
                    onClick={() => setMode("sign_up")}
                    className="text-primary hover:underline"
                  >
                    {t("nav.sign_up")}
                  </button>
                </div>
              </>
            )}
            {mode === "sign_up" && (
              <div>
                {t("auth.have_account")}{" "}
                <button
                  type="button"
                  onClick={() => setMode("sign_in")}
                  className="text-primary hover:underline"
                >
                  {t("nav.sign_in")}
                </button>
              </div>
            )}
            {mode === "forgot" && (
              <button
                type="button"
                onClick={() => setMode("sign_in")}
                className="text-primary hover:underline"
              >
                {t("nav.sign_in")}
              </button>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      <input
        type={type}
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
      />
    </label>
  );
}