import { Link, useNavigate } from "@tanstack/react-router";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { ArrowRight, Mail } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { AuthLayout } from "@/components/layout/AuthLayout";
import { Input } from "@/components/forms";
import { Checkbox } from "@/components/forms/Checkbox";
import { Button } from "@/components/common/Button";
import { useAuth } from "@/hooks/useAuth";
import { useTranslate } from "@/hooks/useTranslate";

import { GoogleIcon } from "./GoogleIcon";
import { PasswordInput } from "./PasswordInput";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  remember: z.boolean().optional(),
});
type FormValues = z.infer<typeof schema>;

const FIELD_CLASSES =
  "h-11 rounded-2xl border-transparent bg-muted/50 transition-colors focus-visible:border-ring focus-visible:bg-background";

export function LoginPage() {
  const { t } = useTranslate(["auth", "common"]);
  const { signIn, signInWithGoogle } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "", remember: true },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await signIn(values.email, values.password);
      toast.success(t("auth:welcome_back"));
      navigate({ to: "/dashboard" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("common:errors.generic"));
    }
  });

  const onGoogle = async () => {
    try {
      await signInWithGoogle();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("common:errors.generic"));
    }
  };

  return (
    <AuthLayout title={t("auth:welcome_back")} subtitle={t("auth:sign_in_to_continue")}>
      <Button
        variant="outline"
        fullWidth
        onClick={onGoogle}
        type="button"
        leftIcon={<GoogleIcon className="h-[18px] w-[18px]" />}
        className="h-11 rounded-full border-border bg-card text-foreground hover:bg-muted/60"
      >
        {t("auth:continue_with_google")}
      </Button>

      <div className="my-4 flex items-center gap-3 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        {t("auth:or")}
        <span className="h-px flex-1 bg-border" />
      </div>

      <form onSubmit={onSubmit} className="space-y-3.5" noValidate>
        <Input
          label={t("auth:email")}
          type="email"
          inputMode="email"
          autoComplete="email"
          leftIcon={<Mail className="h-4 w-4" />}
          error={errors.email && t("auth:validation.email_invalid")}
          required
          className={FIELD_CLASSES}
          {...register("email")}
        />
        <PasswordInput
          label={t("auth:password")}
          autoComplete="current-password"
          error={errors.password && t("auth:validation.password_required")}
          required
          className={FIELD_CLASSES}
          {...register("password")}
        />
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <Checkbox label={t("auth:remember_me")} {...register("remember")} />
          <Link
            to="/forgot-password"
            className="text-sm font-medium text-primary hover:underline"
          >
            {t("auth:forgot_password")}
          </Link>
        </div>
        <Button
          type="submit"
          variant="gradient"
          fullWidth
          isLoading={isSubmitting}
          rightIcon={<ArrowRight className="h-4 w-4 rtl:rotate-180" />}
          className="h-12 rounded-full text-[15px] font-semibold"
        >
          {t("auth:sign_in")}
        </Button>
      </form>
    </AuthLayout>
  );
}
