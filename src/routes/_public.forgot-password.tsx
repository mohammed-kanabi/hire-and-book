import { createFileRoute, Link } from "@tanstack/react-router";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Mail } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { AuthLayout } from "@/components/layout/AuthLayout";
import { Input } from "@/components/forms";
import { Button } from "@/components/common/Button";
import { useAuth } from "@/hooks/useAuth";
import { useTranslate } from "@/hooks/useTranslate";

export const Route = createFileRoute("/_public/forgot-password")({
  head: () => ({ meta: [{ title: "Forgot password — Silav Weddings" }] }),
  component: ForgotPage,
});

const schema = z.object({ email: z.string().email() });
type FormValues = z.infer<typeof schema>;

function ForgotPage() {
  const { t } = useTranslate(["auth", "common"]);
  const { resetPassword } = useAuth();
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  });

  const onSubmit = handleSubmit(async ({ email }) => {
    try {
      await resetPassword(email);
      setSent(true);
      toast.success(t("auth:reset_sent"));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("common:errors.generic"));
    }
  });

  return (
    <AuthLayout
      title={t("auth:reset_password")}
      subtitle={t("auth:forgot_intro")}
      footer={
        <Link to="/login" className="font-medium text-primary hover:underline">
          ← {t("auth:back_to_login")}
        </Link>
      }
    >
      {sent ? (
        <div className="rounded-md border border-border bg-card p-6 text-center">
          <Mail className="mx-auto mb-2 h-8 w-8 text-primary" aria-hidden />
          <p className="text-sm text-muted-foreground">{t("auth:reset_sent")}</p>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <Input
            label={t("auth:email")}
            type="email"
            autoComplete="email"
            leftIcon={<Mail className="h-4 w-4" />}
            error={errors.email && t("auth:validation.email_invalid")}
            required
            {...register("email")}
          />
          <Button type="submit" fullWidth isLoading={isSubmitting}>
            {t("auth:send_reset_link")}
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
