import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Check, Plus, Trash2, Star } from "lucide-react";
import { useTranslation } from "react-i18next";

import { vendorsApi } from "@/features/vendors";
import { Card } from "@/components/common/Card";
import { Button } from "@/components/common/Button";
import { Input, Select, TextArea } from "@/components/forms";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";

interface FormState {
  tier: "basic" | "standard" | "premium";
  name: string;
  description: string;
  price: string;
  currency: string;
  features: string;
  is_active: boolean;
}

const blank = (): FormState => ({
  tier: "standard",
  name: "",
  description: "",
  price: "",
  currency: "USD",
  features: "",
  is_active: true,
});

export function PackagesManager({ vendorId }: { vendorId: string }) {
  const { t } = useTranslation("common");
  const qc = useQueryClient();
  const [form, setForm] = useState<FormState>(blank);

  const TIERS = [
    { value: "basic", label: t("package_booking.tier_basic") },
    { value: "standard", label: t("package_booking.tier_standard") },
    { value: "premium", label: t("package_booking.tier_premium") },
  ] as const;

  const packagesQ = useQuery({
    queryKey: ["vendor", vendorId, "packages"],
    queryFn: () => vendorsApi.packages(vendorId),
  });

  const refresh = () =>
    qc.invalidateQueries({ queryKey: ["vendor", vendorId, "packages"] });

  const add = useMutation({
    mutationFn: async () => {
      if (form.name.trim().length < 2) throw new Error(t("packages_manager.name_required"));
      const price = Number(form.price);
      if (!Number.isFinite(price) || price < 0) throw new Error(t("packages_manager.invalid_price"));
      const features = form.features
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      return vendorsApi.addPackage({
        vendor_id: vendorId,
        tier: form.tier,
        name: form.name.trim(),
        description: form.description.trim() || null,
        price,
        currency: form.currency.trim() || "USD",
        features,
        is_active: form.is_active,
      });
    },
    onSuccess: () => {
      setForm(blank());
      refresh();
      toast.success(t("packages_manager.added"));
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : t("packages_manager.add_failed")),
  });

  const toggleActive = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      vendorsApi.updatePackage(id, { is_active: active }),
    onSuccess: refresh,
  });
  const remove = useMutation({
    mutationFn: (id: string) => vendorsApi.deletePackage(id),
    onSuccess: refresh,
  });

  const items = packagesQ.data ?? [];

  return (
    <div className="space-y-3">
      <Card className="space-y-3">
        <h2 className="text-sm font-semibold">{t("packages_manager.add_title")}</h2>
        <div className="grid grid-cols-2 gap-2">
          <Select
            label={t("packages_manager.tier")}
            value={form.tier}
            onChange={(e) =>
              setForm({ ...form, tier: e.target.value as FormState["tier"] })
            }
            options={TIERS.map((tier) => ({ value: tier.value, label: tier.label }))}
          />
          <Input
            label={t("packages_manager.price")}
            type="number"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
          />
        </div>
        <Input
          label={t("packages_manager.name")}
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          maxLength={120}
        />
        <TextArea
          label={t("packages_manager.description")}
          rows={2}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
        <TextArea
          label={t("packages_manager.features")}
          rows={4}
          placeholder={t("packages_manager.features_placeholder")}
          value={form.features}
          onChange={(e) => setForm({ ...form, features: e.target.value })}
        />
        <Input
          label={t("packages_manager.currency")}
          value={form.currency}
          onChange={(e) => setForm({ ...form, currency: e.target.value })}
          maxLength={6}
        />
        <div className="flex justify-end">
          <Button onClick={() => add.mutate()} isLoading={add.isPending} size="sm">
            <Plus className="me-1 h-4 w-4" /> {t("packages_manager.add_btn")}
          </Button>
        </div>
      </Card>

      <Card>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold">{t("packages_manager.your_packages")}</h2>
          <span className="text-xs text-muted-foreground">{items.length}</span>
        </div>
        {packagesQ.isLoading ? (
          <div className="flex h-32 items-center justify-center">
            <LoadingSpinner />
          </div>
        ) : items.length === 0 ? (
          <p className="py-4 text-center text-xs text-muted-foreground">
            {t("packages_manager.empty")}
          </p>
        ) : (
          <ul className="space-y-2">
            {items.map((p) => {
              const features = Array.isArray(p.features) ? (p.features as string[]) : [];
              return (
                <li
                  key={p.id}
                  className="rounded-xl border border-border p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-secondary-foreground">
                          {t(`package_booking.tier_${p.tier.toLowerCase()}` as never, { defaultValue: p.tier })}
                        </span>
                        <p className="truncate text-sm font-semibold">{p.name}</p>
                      </div>
                      <p className="mt-1 text-sm font-bold text-primary">
                        {p.currency} {Number(p.price).toLocaleString()}
                      </p>
                      {p.description && (
                        <p className="mt-1 text-xs text-muted-foreground">{p.description}</p>
                      )}
                      {features.length > 0 && (
                        <ul className="mt-2 space-y-1">
                          {features.map((f, i) => (
                            <li key={i} className="flex items-start gap-1.5 text-xs">
                              <Check className="mt-0.5 h-3 w-3 text-emerald-600" />
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <label className="flex items-center gap-1 text-[11px] text-muted-foreground">
                        <input
                          type="checkbox"
                          checked={!!p.is_active}
                          onChange={(e) =>
                            toggleActive.mutate({ id: p.id, active: e.target.checked })
                          }
                        />
                        {t("packages_manager.active")}
                      </label>
                      <button
                        type="button"
                        onClick={() => remove.mutate(p.id)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-destructive hover:bg-destructive/10"
                        aria-label={t("packages_manager.delete_aria")}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
      <p className="text-[11px] text-muted-foreground">
        <Star className="me-1 inline h-3 w-3 text-amber-500" />
        {t("packages_manager.tip")}
      </p>
    </div>
  );
}
