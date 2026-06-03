import { createFileRoute, Link } from "@tanstack/react-router";
import { Mail } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { useTranslate } from "@/hooks/useTranslate";

export const Route = createFileRoute("/_public/verify-email")({
  head: () => ({ meta: [{ title: "Verify email — Evently" }] }),
  component: VerifyEmailPage,
});

function VerifyEmailPage() {
  const { t } = useTranslate(["common", "auth"]);
  return (
    <AppShell>
      <div className="mx-auto max-w-md py-20 text-center">
        <Mail className="mx-auto h-12 w-12 text-primary" aria-hidden />
        <h1 className="mt-4 text-2xl font-bold">{t("common:pages.verify_email_title")}</h1>
        <p className="mt-2 text-muted-foreground">{t("common:pages.verify_email_desc")}</p>
        <Link to="/login" className="mt-6 inline-flex rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
          {t("auth:sign_in")}
        </Link>
      </div>
    </AppShell>
  );
}
