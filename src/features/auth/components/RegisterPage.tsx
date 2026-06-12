import { useNavigate } from "@tanstack/react-router";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { ArrowRight, Mail, Phone } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { AuthLayout } from "@/components/layout/AuthLayout";
import { Input } from "@/components/forms";
import { Button } from "@/components/common/Button";
import { useAuth } from "@/hooks/useAuth";
import { useTranslate } from "@/hooks/useTranslate";

import { GoogleIcon } from "./GoogleIcon";
import { PasswordInput } from "./PasswordInput";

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

const FIELD_CLASSES =
  "h-11 rounded-2xl border-transparent bg-muted/50 transition-colors focus-visible:border-ring focus-visible:bg-background";

export function RegisterPage() {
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
    <AuthLayout title={t("auth:create_account")} subtitle={t("auth:create_account_subtitle")}>
      <Button
        variant="outline"
        fullWidth
        type="button"
        onClick={() => void signInWithGoogle()}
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
        <div className="grid grid-cols-2 gap-3">
          <Input
            label={t("auth:first_name")}
            autoComplete="given-name"
            error={errors.first_name && t("auth:validation.first_name_required")}
            required
            className={FIELD_CLASSES}
            {...register("first_name")}
          />
          <Input
            label={t("auth:last_name")}
            autoComplete="family-name"
            error={errors.last_name && t("auth:validation.last_name_required")}
            required
            className={FIELD_CLASSES}
            {...register("last_name")}
          />
        </div>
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
        <Input
          label={t("auth:phone")}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          leftIcon={<Phone className="h-4 w-4" />}
          error={errMsg(errors.phone?.message)}
          className={FIELD_CLASSES}
          {...register("phone")}
        />
        <PasswordInput
          label={t("auth:password")}
          autoComplete="new-password"
          hint={t("auth:validation.password_min")}
          error={errors.password && t("auth:validation.password_min")}
          required
          className={FIELD_CLASSES}
          {...register("password")}
        />
        <PasswordInput
          label={t("auth:confirm_password")}
          autoComplete="new-password"
          error={errMsg(errors.confirm?.message)}
          required
          className={FIELD_CLASSES}
          {...register("confirm")}
        />
        <Button
          type="submit"
          variant="gradient"
          fullWidth
          isLoading={isSubmitting}
          rightIcon={<ArrowRight className="h-4 w-4 rtl:rotate-180" />}
          className="h-12 rounded-full text-[15px] font-semibold"
        >
          {t("auth:sign_up")}
        </Button>
      </form>
    </AuthLayout>
  );
}
