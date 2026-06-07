import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/common/Card";
import { Button } from "@/components/common/Button";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Input, Select, TextArea } from "@/components/forms";
import { useAuth } from "@/hooks/useAuth";
import {
  useCreateVendor,
  useVendorByUser,
} from "@/services/queries/useVendors";
import { vendorsApi } from "@/services/api/vendors.api";
import {
  BUSINESS_TYPES,
  vendorBusinessSchema,
  vendorServiceSchema,
  type VendorBusinessForm,
  type VendorServiceForm,
} from "@/utils/validators";

export const Route = createFileRoute("/_authenticated/vendor/register")({
  head: () => ({ meta: [{ title: "Become a vendor — Silav Weddings" }] }),
  component: VendorRegisterPage,
});

function VendorRegisterPage() {
  const { t } = useTranslation("vendors");
  const { user, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const existing = useVendorByUser(user?.id);
  const createVendor = useCreateVendor();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [services, setServices] = useState<VendorServiceForm[]>([]);

  const businessForm = useForm<VendorBusinessForm>({
    resolver: zodResolver(vendorBusinessSchema),
    defaultValues: {
      business_name: "",
      business_type: "other",
      description: "",
      city: "",
      country: "",
      website: "",
    },
  });

  const serviceForm = useForm<VendorServiceForm>({
    resolver: zodResolver(vendorServiceSchema),
    defaultValues: { name: "", description: "", price: 0, duration: "" },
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

  const onBusinessSubmit = businessForm.handleSubmit(() => setStep(2));

  const addServiceFromForm = serviceForm.handleSubmit((v) => {
    setServices((prev) => [...prev, v]);
    serviceForm.reset({ name: "", description: "", price: 0, duration: "" });
  });

  const onSubmitFinal = async () => {
    if (!user) return;
    const bv = businessForm.getValues();
    try {
      const vendor = await createVendor.mutateAsync({
        user_id: user.id,
        business_name: bv.business_name,
        business_type: bv.business_type,
        description: bv.description || null,
        address: bv.address || null,
        city: bv.city || null,
        state: bv.state || null,
        country: bv.country || null,
        postal_code: bv.postal_code || null,
        website: bv.website || null,
      });
      // Insert collected services sequentially.
      for (const s of services) {
        await vendorsApi.addService({
          vendor_id: vendor.id,
          name: s.name,
          description: s.description || null,
          price: s.price,
          duration: s.duration || null,
        });
      }
      await refreshProfile();
      toast.success(t("registration.success_toast"));
      navigate({ to: "/vendor/manage" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    }
  };

  const typeOptions = BUSINESS_TYPES.map((b) => ({
    value: b,
    label: t(`business_types.${b}`),
  }));

  return (
    <AppShell withSidebar>
      <div className="mx-auto max-w-2xl space-y-4">
        <header>
          <h1 className="text-2xl font-bold">{t("registration.title")}</h1>
          <p className="text-sm text-muted-foreground">{t("registration.subtitle")}</p>
          <p className="mt-2 text-xs text-muted-foreground">
            {t("registration.step", { current: step, total: 3 })}
          </p>
        </header>

        {step === 1 && (
          <Card className="p-6">
            <h2 className="mb-4 text-lg font-semibold">{t("registration.step_business")}</h2>
            <form onSubmit={onBusinessSubmit} className="space-y-4">
              <Input
                label={t("management.services.name")}
                required
                error={businessForm.formState.errors.business_name?.message}
                {...businessForm.register("business_name")}
              />
              <Select
                label={t("filters.category")}
                options={typeOptions}
                {...businessForm.register("business_type")}
              />
              <TextArea
                label={t("management.services.description")}
                rows={4}
                {...businessForm.register("description")}
              />
              <div className="grid grid-cols-2 gap-3">
                <Input label={t("filters.city")} {...businessForm.register("city")} />
                <Input label="Country" {...businessForm.register("country")} />
              </div>
              <Input label={t("profile.website")} type="url" {...businessForm.register("website")} />
              <div className="flex justify-end">
                <Button type="submit">{t("registration.next")}</Button>
              </div>
            </form>
          </Card>
        )}

        {step === 2 && (
          <Card className="p-6 space-y-4">
            <h2 className="text-lg font-semibold">{t("registration.step_services")}</h2>
            <p className="text-xs text-muted-foreground">
              {t("registration.skip_services_hint")}
            </p>
            <form onSubmit={addServiceFromForm} className="space-y-3 rounded-lg border border-dashed border-border p-3">
              <Input label={t("management.services.name")} required {...serviceForm.register("name")} />
              <div className="grid grid-cols-2 gap-3">
                <Input label={t("management.services.price")} type="number" required {...serviceForm.register("price")} />
                <Input
                  label={t("management.services.duration")}
                  placeholder={t("management.services.duration_placeholder")}
                  {...serviceForm.register("duration")}
                />
              </div>
              <TextArea label={t("management.services.description")} rows={2} {...serviceForm.register("description")} />
              <Button type="submit" variant="outline" size="sm">
                <Plus className="me-1 h-4 w-4" />
                {t("registration.add_another_service")}
              </Button>
            </form>

            {services.length > 0 && (
              <ul className="divide-y divide-border rounded-md border border-border">
                {services.map((s, i) => (
                  <li key={i} className="flex items-center justify-between p-3 text-sm">
                    <span>{s.name} — <strong>{Number(s.price).toLocaleString()}</strong></span>
                    <button
                      type="button"
                      className="text-destructive"
                      onClick={() => setServices((prev) => prev.filter((_, idx) => idx !== i))}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className="flex justify-between">
              <Button variant="ghost" onClick={() => setStep(1)} type="button">
                {t("registration.back")}
              </Button>
              <Button type="button" onClick={() => setStep(3)}>
                {t("registration.next")}
              </Button>
            </div>
          </Card>
        )}

        {step === 3 && (
          <Card className="p-6 space-y-4">
            <h2 className="text-lg font-semibold">{t("registration.step_review")}</h2>
            <dl className="grid grid-cols-2 gap-2 text-sm">
              <dt className="text-muted-foreground">Business name</dt>
              <dd>{businessForm.getValues("business_name")}</dd>
              <dt className="text-muted-foreground">Type</dt>
              <dd>{t(`business_types.${businessForm.getValues("business_type")}`)}</dd>
              <dt className="text-muted-foreground">City</dt>
              <dd>{businessForm.getValues("city") || "—"}</dd>
              <dt className="text-muted-foreground">Services</dt>
              <dd>{services.length}</dd>
            </dl>
            <div className="flex justify-between">
              <Button variant="ghost" onClick={() => setStep(2)} type="button">
                {t("registration.back")}
              </Button>
              <Button type="button" isLoading={createVendor.isPending} onClick={onSubmitFinal}>
                {t("registration.submit")}
              </Button>
            </div>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
