import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Lock } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { AuthLayout } from "@/components/layout/AuthLayout";
import { Input } from "@/components/forms";
import { Button } from "@/components/common/Button";
import { useAuth } from "@/hooks/useAuth";
import { useTranslate } from "@/hooks/useTranslate";

export const Route = createFileRoute("/reset-password")({
  ssr: false,
  head: () => ({ meta: [{ title: "Reset password — Silav Weddings" }] }),
  component: ResetPasswordPage,
});

const schema = z
  .object({
    password: z.string().min(8),
    confirm: z.string().min(8),
  })
  .refine((d) => d.password === d.confirm, {
    path: ["confirm"],
    message: "passwords_mismatch",
  });
type FormValues = z.infer<typeof schema>;

function ResetPasswordPage() {
  const { t } = useTranslate(["auth", "common"]);
  const { updatePassword, signOut } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { password: "", confirm: "" },
  });

  const onSubmit = handleSubmit(async ({ password }) => {
    try {
      await updatePassword(password);
      toast.success(t("auth:password_updated"));
      // Sign out the recovery session so the user logs in fresh.
      await signOut().catch(() => undefined);
      navigate({ to: "/login" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("common:errors.generic"));
    }
  });

  return (
    <AuthLayout title={t("auth:update_password")} subtitle={t("auth:reset_intro")}>
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <Input
          label={t("auth:password")}
          type="password"
          autoComplete="new-password"
          leftIcon={<Lock className="h-4 w-4" />}
          error={errors.password && t("auth:validation.password_min")}
          required
          {...register("password")}
        />
        <Input
          label={t("auth:confirm_password")}
          type="password"
          autoComplete="new-password"
          leftIcon={<Lock className="h-4 w-4" />}
          error={
            errors.confirm &&
            t(`auth:validation.${errors.confirm.message}`, {
              defaultValue: t("auth:validation.passwords_mismatch"),
            })
          }
          required
          {...register("confirm")}
        />
        <Button type="submit" fullWidth isLoading={isSubmitting}>
          {t("auth:update_password")}
        </Button>
      </form>
    </AuthLayout>
  );
}
