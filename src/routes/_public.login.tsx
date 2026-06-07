import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Mail, Lock } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { AuthLayout } from "@/components/layout/AuthLayout";
import { Input } from "@/components/forms";
import { Checkbox } from "@/components/forms/Checkbox";
import { Button } from "@/components/common/Button";
import { useAuth } from "@/hooks/useAuth";
import { useTranslate } from "@/hooks/useTranslate";

export const Route = createFileRoute("/_public/login")({
  head: () => ({ meta: [{ title: "Sign in — Silav Weddings" }] }),
  component: LoginPage,
});

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  remember: z.boolean().optional(),
});
type FormValues = z.infer<typeof schema>;

function LoginPage() {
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

  const demoLogin = async (email: string, password: string) => {
    try {
      await signIn(email, password);
      toast.success(t("auth:welcome_back"));
      navigate({ to: "/dashboard" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("common:errors.generic"));
    }
  };

  const onGoogle = async () => {
    try {
      await signInWithGoogle();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("common:errors.generic"));
    }
  };

  return (
    <AuthLayout
      title={t("auth:welcome_back")}
      subtitle={t("auth:sign_in_to_continue")}
      footer={
        <>
          {t("auth:no_account")}{" "}
          <Link to="/register" className="font-medium text-primary hover:underline">
            {t("auth:sign_up")}
          </Link>
        </>
      }
    >
      <Button variant="outline" fullWidth onClick={onGoogle} type="button">
        {t("auth:continue_with_google")}
      </Button>
      <div className="my-2 flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        {t("auth:or")}
        <span className="h-px flex-1 bg-border" />
      </div>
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
        <Input
          label={t("auth:password")}
          type="password"
          autoComplete="current-password"
          leftIcon={<Lock className="h-4 w-4" />}
          error={errors.password && t("auth:validation.password_required")}
          required
          {...register("password")}
        />
        <div className="flex items-center justify-between">
          <Checkbox label={t("auth:remember_me")} {...register("remember")} />
          <Link
            to="/forgot-password"
            className="text-sm font-medium text-primary hover:underline"
          >
            {t("auth:forgot_password")}
          </Link>
        </div>
        <Button type="submit" fullWidth isLoading={isSubmitting}>
          {t("auth:sign_in")}
        </Button>
      </form>
      <div className="mt-6 rounded-xl border border-dashed border-border bg-muted/30 p-4">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Demo accounts
        </p>
        <div className="grid grid-cols-1 gap-2">
          <Button
            variant="outline"
            size="sm"
            type="button"
            onClick={() => demoLogin("admin@demo.silav.app", "DemoAdmin123!")}
          >
            Sign in as Admin
          </Button>
          <Button
            variant="outline"
            size="sm"
            type="button"
            onClick={() => demoLogin("vendor@demo.silav.app", "DemoVendor123!")}
          >
            Sign in as Vendor
          </Button>
          <Button
            variant="outline"
            size="sm"
            type="button"
            onClick={() => demoLogin("user@demo.silav.app", "DemoUser123!")}
          >
            Sign in as User
          </Button>
        </div>
      </div>
    </AuthLayout>
  );
}
