import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { ShieldCheck } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/common/Card";
import { Button } from "@/components/common/Button";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Input, Select, TextArea } from "@/components/forms";
import { useAuth } from "@/hooks/useAuth";
import { useCreateVendor, useVendorByUser } from "@/services/queries/useVendors";
import {
  BUSINESS_TYPES,
  vendorBusinessSchema,
  type VendorBusinessForm,
} from "@/utils/validators";

export const Route = createFileRoute("/_authenticated/vendor/register")({
  head: () => ({ meta: [{ title: "Request vendor verification — Silav Weddings" }] }),
  component: VendorRegisterPage,
});

function VendorRegisterPage() {
  const { t } = useTranslation("vendors");
  const { user, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const existing = useVendorByUser(user?.id);
  const createVendor = useCreateVendor();

  const form = useForm<VendorBusinessForm>({
    resolver: zodResolver(vendorBusinessSchema),
    defaultValues: {
      business_name: "",
      business_type: "other",
      description: "",
      city: "",
      country: "",
    },
  });

  if (existing.isLoading) {
    return (
      <AppShell withSidebar>
        <div className="flex justify-center py-16"><LoadingSpinner /></div>
      </AppShell>
    );
  }

  if (existing.data) {
    return (
      <AppShell withSidebar>
        <Card className="mx-auto max-w-lg p-8 text-center">
          <h1 className="text-xl font-semibold">{t("registration.already_vendor")}</h1>
          <Link
            to="/vendor/manage"
            className="mt-4 inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground"
          >
            {t("registration.go_to_management")}
          </Link>
        </Card>
      </AppShell>
    );
  }

  const onSubmit = form.handleSubmit(async (bv) => {
    if (!user) return;
    try {
      await createVendor.mutateAsync({
        user_id: user.id,
        business_name: bv.business_name,
        business_type: bv.business_type,
        description: bv.description || null,
        city: bv.city || null,
        country: bv.country || null,
      });
      await refreshProfile();
      toast.success("Verification request submitted. We'll review it shortly.");
      navigate({ to: "/vendor/manage" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    }
  });

  const typeOptions = BUSINESS_TYPES.map((b) => ({
    value: b,
    label: t(`business_types.${b}`),
  }));

  return (
    <AppShell withSidebar>
      <div className="mx-auto max-w-xl space-y-4">
        <header className="text-center">
          <div className="mx-auto mb-2 inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold">Request vendor verification</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Tell us about your business. An admin will review your request, and once approved you can add photos, services and full details.
          </p>
        </header>

        <Card className="p-6">
          <form onSubmit={onSubmit} className="space-y-4">
            <Input
              label="Business name"
              required
              error={form.formState.errors.business_name?.message}
              {...form.register("business_name")}
            />
            <Select
              label={t("filters.category")}
              options={typeOptions}
              {...form.register("business_type")}
            />
            <TextArea
              label="Short description"
              rows={4}
              placeholder="What does your business do?"
              {...form.register("description")}
            />
            <div className="grid grid-cols-2 gap-3">
              <Input label={t("filters.city")} {...form.register("city")} />
              <Input label="Country" {...form.register("country")} />
            </div>
            <div className="flex justify-end pt-2">
              <Button type="submit" isLoading={createVendor.isPending}>
                Submit for verification
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </AppShell>
  );
}
