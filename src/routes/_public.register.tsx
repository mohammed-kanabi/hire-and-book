import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { AuthLayout } from "@/components/layout/AuthLayout";
import { Input } from "@/components/forms";
import { Button } from "@/components/common/Button";
import { useAuth } from "@/hooks/useAuth";
import { useTranslate } from "@/hooks/useTranslate";

export const Route = createFileRoute("/_public/register")({
  head: () => ({ meta: [{ title: "Sign up — Silav Weddings" }] }),
  component: RegisterPage,
});

const schema = z
  .object({
    first_name: z.string().trim().min(1),
    last_name: z.string().trim().min(1),
    email: z.string().email(),
    phone: z
      .string()
      .trim()
      .optional()
      .refine(
        (v) => !v || /^[+0-9 ()-]{6,20}$/.test(v),
        { message: "phone_invalid" },
      ),
    password: z.string().min(8),
    confirm: z.string().min(8),
  })
  .refine((d) => d.password === d.confirm, {
    path: ["confirm"],
    message: "passwords_mismatch",
  });
type FormValues = z.infer<typeof schema>;

function RegisterPage() {
  const { t } = useTranslate(["auth", "common"]);
  const { signUp, signInWithGoogle } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { first_name: "", last_name: "", email: "", phone: "", password: "", confirm: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const { needsEmailConfirmation } = await signUp(values.email, values.password, {
        first_name: values.first_name,
        last_name: values.last_name,
        phone: values.phone || undefined,
      });
      if (needsEmailConfirmation) {
        toast.success(t("auth:check_email"));
        navigate({
          to: "/verify-email",
          search: { email: values.email },
        });
      } else {
        toast.success(t("auth:welcome_back"));
        navigate({ to: "/dashboard" });
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("common:errors.generic"));
    }
  });

  const errMsg = (key?: string, fallback?: string) =>
    key ? t(`auth:validation.${key}`, { defaultValue: fallback ?? key }) : undefined;

  return (
    <AuthLayout
      title={t("auth:create_account")}
      subtitle={t("auth:create_account_subtitle")}
      footer={
        <>
          {t("auth:have_account")}{" "}
          <Link to="/login" className="font-medium text-primary hover:underline">
            {t("auth:sign_in")}
          </Link>
        </>
      }
    >
      <Button variant="outline" fullWidth type="button" onClick={() => void signInWithGoogle()}>
        {t("auth:continue_with_google")}
      </Button>
      <div className="my-2 flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        {t("auth:or")}
        <span className="h-px flex-1 bg-border" />
      </div>
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <div className="grid grid-cols-2 gap-3">
          <Input
            label={t("auth:first_name")}
            autoComplete="given-name"
            error={errors.first_name && t("auth:validation.first_name_required")}
            required
            {...register("first_name")}
          />
          <Input
            label={t("auth:last_name")}
            autoComplete="family-name"
            error={errors.last_name && t("auth:validation.last_name_required")}
            required
            {...register("last_name")}
          />
        </div>
        <Input
          label={t("auth:email")}
          type="email"
          autoComplete="email"
          error={errors.email && t("auth:validation.email_invalid")}
          required
          {...register("email")}
        />
        <Input
          label={t("auth:phone")}
          type="tel"
          autoComplete="tel"
          error={errMsg(errors.phone?.message)}
          {...register("phone")}
        />
        <Input
          label={t("auth:password")}
          type="password"
          autoComplete="new-password"
          error={errors.password && t("auth:validation.password_min")}
          required
          {...register("password")}
        />
        <Input
          label={t("auth:confirm_password")}
          type="password"
          autoComplete="new-password"
          error={errMsg(errors.confirm?.message)}
          required
          {...register("confirm")}
        />
        <Button type="submit" fullWidth isLoading={isSubmitting}>
          {t("auth:sign_up")}
        </Button>
      </form>
    </AuthLayout>
  );
}
