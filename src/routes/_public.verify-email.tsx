import { createFileRoute, Link } from "@tanstack/react-router";
import { Mail } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { AuthLayout } from "@/components/layout/AuthLayout";
import { Button } from "@/components/common/Button";
import { useTranslate } from "@/hooks/useTranslate";
import { supabase } from "@/lib/supabase";

const searchSchema = z.object({
  email: z.string().email().optional(),
});

export const Route = createFileRoute("/_public/verify-email")({
  head: () => ({ meta: [{ title: "Verify email — Silav Weddings" }] }),
  validateSearch: (s) => searchSchema.parse(s),
  component: VerifyEmailPage,
});

function VerifyEmailPage() {
  const { t } = useTranslate(["auth", "common"]);
  const { email } = Route.useSearch();
  const [busy, setBusy] = useState(false);

  const onResend = async () => {
    if (!email) return;
    setBusy(true);
    try {
      const { error } = await supabase.auth.resend({ type: "signup", email });
      if (error) throw error;
      toast.success(t("auth:resend_sent"));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("common:errors.generic"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title={t("auth:verify_email_title")}
      subtitle={
        email
          ? t("auth:verify_email_desc", { email })
          : t("auth:verify_email_generic")
      }
      footer={
        <Link to="/login" className="font-medium text-primary hover:underline">
          ← {t("auth:back_to_login")}
        </Link>
      }
    >
      <div className="rounded-md border border-border bg-card p-6 text-center">
        <Mail className="mx-auto mb-3 h-10 w-10 text-primary" aria-hidden />
        <p className="text-sm text-muted-foreground">{t("auth:check_email")}</p>
      </div>
      {email && (
        <Button variant="outline" fullWidth onClick={onResend} isLoading={busy}>
          {t("auth:resend_email")}
        </Button>
      )}
    </AuthLayout>
  );
}
