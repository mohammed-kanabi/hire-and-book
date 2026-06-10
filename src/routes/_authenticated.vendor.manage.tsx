import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import {
  MapPin,
  ShieldCheck,
  Image as ImageIcon,
  Layers,
  Star,
  PlusCircle,
  Clock,
  XCircle,
  Save,
  Trash2,
  Plus,
} from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/common/Card";
import { Button } from "@/components/common/Button";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { EmptyState } from "@/components/common/EmptyState";
import { ImageUploader } from "@/components/common/ImageUploader";
import { Input, Select, TextArea } from "@/components/forms";
import { useUpload } from "@/hooks/useUpload";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { vendorsApi } from "@/features/vendors";
import { BUSINESS_TYPES } from "@/utils/validators";
import { validateImage } from "@/utils/imageValidation";
import type { BusinessType } from "@/@types/vendor.types";
import { AvailabilityCalendar } from "@/components/vendors/AvailabilityCalendar";
import { PackagesManager } from "@/components/vendors/PackagesManager";

type VendorManageTab = "details" | "portfolio" | "services" | "packages" | "calendar";

export const Route = createFileRoute("/_authenticated/vendor/manage")({
  head: () => ({ meta: [{ title: "Manage vendor — Silav Weddings" }] }),
  validateSearch: (search): { tab: VendorManageTab } => {
    const tab = (search as { tab?: string }).tab;
    if (
      tab === "portfolio" ||
      tab === "services" ||
      tab === "packages" ||
      tab === "calendar"
    )
      return { tab };
    return { tab: "details" };
  },
  component: VendorManagePage,
});

function VendorManagePage() {
  const { t } = useTranslation("common");
  const { tab } = Route.useSearch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const qc = useQueryClient();
  const userId = user?.id;

  const vendorQ = useQuery({
    enabled: !!userId,
    queryKey: ["vendor", "byUser", userId],
    queryFn: () => vendorsApi.getByUser(userId!),
  });
  const vendor = vendorQ.data;

  if (vendorQ.isLoading) {
    return (
      <AppShell>
        <div className="flex h-64 items-center justify-center">
          <LoadingSpinner />
        </div>
      </AppShell>
    );
  }

  if (!vendor) {
    return (
      <AppShell>
        <EmptyState
          title={t("vendor_manage.become_title")}
          description={t("vendor_manage.become_desc")}
          action={
            <Link
              to="/vendor/register"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"
            >
              <PlusCircle className="h-4 w-4" /> {t("vendor_manage.request_verification")}
            </Link>
          }
        />
      </AppShell>
    );
  }

  if (vendor.verification_status !== "approved") {
    const isRejected = vendor.verification_status === "rejected";
    return (
      <AppShell>
        <Card className="mx-auto max-w-xl p-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-secondary">
            {isRejected ? (
              <XCircle className="h-7 w-7 text-destructive" />
            ) : (
              <Clock className="h-7 w-7 text-amber-600" />
            )}
          </div>
          <h1 className="text-xl font-bold">
            {isRejected ? t("vendor_manage.verification_rejected") : t("vendor_manage.verification_in_progress")}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {isRejected
              ? t("vendor_manage.rejected_desc")
              : t("vendor_manage.pending_desc")}
          </p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-medium">
            <ShieldCheck className="h-3.5 w-3.5" />
            {t("vendor_manage.status_label")}: {vendor.verification_status}
          </div>
        </Card>
      </AppShell>
    );
  }

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["vendor", "byUser", userId] });
    qc.invalidateQueries({ queryKey: ["vendor", vendor.id] });
  };

  return (
    <AppShell>
      <div className="space-y-4">
        {/* Cover + header */}
        <Card className="overflow-hidden p-0">
          <CoverEditor vendor={vendor} userId={userId!} onSaved={refresh} />
          <div className="space-y-2 p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  {t("vendor_manage.your_profile")}
                </p>
                <h1 className="truncate text-xl font-bold">{vendor.business_name}</h1>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span className="rounded-full bg-secondary px-2 py-0.5 font-medium capitalize text-secondary-foreground">
                    {vendor.business_type}
                  </span>
                  {vendor.city && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3" /> {vendor.city}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 text-emerald-600">
                    <ShieldCheck className="h-3 w-3" /> {t("vendor_manage.approved")}
                  </span>
                  {vendor.rating != null && (
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      {Number(vendor.rating).toFixed(1)}
                    </span>
                  )}
                </div>
              </div>
              <Link
                to="/vendors/$vendorId"
                params={{ vendorId: vendor.id }}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-primary px-3 text-xs font-medium text-primary hover:bg-primary/10"
              >
                {t("vendor_manage.view_public")}
              </Link>
            </div>
          </div>
        </Card>

        <Tabs
          value={tab}
          onValueChange={(next) =>
            navigate({
              to: "/vendor/manage",
              search: { tab: next as VendorManageTab },
              replace: true,
            })
          }
          className="w-full"
        >
          <TabsList className="flex w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-5">
            <TabsTrigger value="details" className="shrink-0 sm:shrink">{t("vendor_manage.tabs.details")}</TabsTrigger>
            <TabsTrigger value="portfolio" className="shrink-0 sm:shrink">{t("vendor_manage.tabs.photos")}</TabsTrigger>
            <TabsTrigger value="services" className="shrink-0 sm:shrink">{t("vendor_manage.tabs.services")}</TabsTrigger>
            <TabsTrigger value="packages" className="shrink-0 sm:shrink">{t("vendor_manage.tabs.packages")}</TabsTrigger>
            <TabsTrigger value="calendar" className="shrink-0 sm:shrink">{t("vendor_manage.tabs.calendar")}</TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="mt-4">
            <DetailsForm vendor={vendor} onSaved={refresh} />
          </TabsContent>

          <TabsContent value="portfolio" className="mt-4">
            <PortfolioManager vendorId={vendor.id} userId={userId!} />
          </TabsContent>

          <TabsContent value="services" className="mt-4">
            <ServicesManager vendorId={vendor.id} />
          </TabsContent>

          <TabsContent value="packages" className="mt-4">
            <PackagesManager vendorId={vendor.id} />
          </TabsContent>

          <TabsContent value="calendar" className="mt-4">
            <AvailabilityCalendar vendorId={vendor.id} />
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}

/* ------------------------------ Cover ------------------------------ */

function CoverEditor({
  vendor,
  userId,
  onSaved,
}: {
  vendor: { id: string; cover_image_url?: string | null };
  userId: string;
  onSaved: () => void;
}) {
  const { t } = useTranslation("common");
  const [url, setUrl] = useState(vendor.cover_image_url ?? "");
  const [saving, setSaving] = useState(false);

  const save = async (next: string) => {
    setSaving(true);
    try {
      await vendorsApi.update(vendor.id, { cover_image_url: next || null });
      setUrl(next);
      onSaved();
      toast.success(t("vendor_manage.cover_updated"));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t("vendor_manage.update_failed"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="relative">
      <ImageUploader
        value={url}
        onChange={(next) => void save(next)}
        bucket="covers"
        folder={`${userId}/${vendor.id}`}
        aspect="wide"
        className="m-0"
      />
      {saving && (
        <div className="pointer-events-none absolute right-3 top-3 rounded-full bg-background/90 px-2 py-0.5 text-[10px] font-medium shadow">
          {t("vendor_manage.saving")}
        </div>
      )}
    </div>
  );
}

/* ------------------------------ Details ------------------------------ */

interface DetailsState {
  business_name: string;
  business_type: BusinessType;
  description: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postal_code: string;
}

function DetailsForm({
  vendor,
  onSaved,
}: {
  vendor: NonNullable<Awaited<ReturnType<typeof vendorsApi.getByUser>>>;
  onSaved: () => void;
}) {
  const { t } = useTranslation("common");
  const [form, setForm] = useState<DetailsState>({
    business_name: vendor.business_name,
    business_type: vendor.business_type as BusinessType,
    description: vendor.description ?? "",
    address: vendor.address ?? "",
    city: vendor.city ?? "",
    state: vendor.state ?? "",
    country: vendor.country ?? "",
    postal_code: vendor.postal_code ?? "",
  });

  useEffect(() => {
    setForm({
      business_name: vendor.business_name,
      business_type: vendor.business_type as BusinessType,
      description: vendor.description ?? "",
      address: vendor.address ?? "",
      city: vendor.city ?? "",
      state: vendor.state ?? "",
      country: vendor.country ?? "",
      postal_code: vendor.postal_code ?? "",
    });
  }, [vendor]);

  const save = useMutation({
    mutationFn: async () => {
      if (form.business_name.trim().length < 2) {
        throw new Error(t("vendor_manage.business_name_required"));
      }
      return vendorsApi.update(vendor.id, {
        business_name: form.business_name.trim(),
        business_type: form.business_type,
        description: form.description.trim() || null,
        address: form.address.trim() || null,
        city: form.city.trim() || null,
        state: form.state.trim() || null,
        country: form.country.trim() || null,
        postal_code: form.postal_code.trim() || null,
      });
    },
    onSuccess: () => {
      onSaved();
      toast.success(t("vendor_manage.details_saved"));
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : t("vendor_manage.save_failed")),
  });

  const typeOptions = BUSINESS_TYPES.map((b) => ({ value: b, label: b }));

  return (
    <Card className="space-y-3">
      <Input
        label={t("vendor_manage.business_name")}
        value={form.business_name}
        onChange={(e) => setForm({ ...form, business_name: e.target.value })}
        maxLength={120}
      />
      <Select
        label={t("vendor_manage.category")}
        options={typeOptions}
        value={form.business_type}
        onChange={(e) =>
          setForm({ ...form, business_type: e.target.value as BusinessType })
        }
      />
      <TextArea
        label={t("vendor_manage.description")}
        rows={4}
        value={form.description}
        onChange={(e) => setForm({ ...form, description: e.target.value })}
        maxLength={2000}
      />
      <Input
        label={t("vendor_manage.address")}
        value={form.address}
        onChange={(e) => setForm({ ...form, address: e.target.value })}
      />
      <div className="grid grid-cols-2 gap-2">
        <Input
          label={t("vendor_manage.city")}
          value={form.city}
          onChange={(e) => setForm({ ...form, city: e.target.value })}
        />
        <Input
          label={t("vendor_manage.state")}
          value={form.state}
          onChange={(e) => setForm({ ...form, state: e.target.value })}
        />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Input
          label={t("vendor_manage.country")}
          value={form.country}
          onChange={(e) => setForm({ ...form, country: e.target.value })}
        />
        <Input
          label={t("vendor_manage.postal_code")}
          value={form.postal_code}
          onChange={(e) => setForm({ ...form, postal_code: e.target.value })}
        />
      </div>
      <div className="flex justify-end">
        <Button onClick={() => save.mutate()} isLoading={save.isPending}>
          <Save className="me-1.5 h-4 w-4" /> {t("vendor_manage.save_changes")}
        </Button>
      </div>
    </Card>
  );
}

/* ------------------------------ Portfolio ------------------------------ */

function PortfolioManager({ vendorId, userId }: { vendorId: string; userId: string }) {
  const { t } = useTranslation("common");
  const qc = useQueryClient();
  const { upload, uploading } = useUpload();
  const portfolioQ = useQuery({
    queryKey: ["vendor", vendorId, "portfolio"],
    queryFn: () => vendorsApi.portfolio(vendorId),
  });

  const items = portfolioQ.data ?? [];

  const onPick = async (files: FileList | null) => {
    if (!files?.length) return;
    let added = 0;
    let skipped = 0;
    for (const file of Array.from(files)) {
      const check = validateImage(file);
      if (!check.valid) {
        toast.error(check.error!);
        skipped++;
        continue;
      }
      try {
        const res = await upload("portfolios", file, { folder: `${userId}/${vendorId}` });
        await vendorsApi.addPortfolioItem({
          vendor_id: vendorId,
          image_url: res.publicUrl,
          caption: null,
        });
        added++;
      } catch (e) {
        toast.error(
          e instanceof Error ? e.message : t("vendor_manage.upload_failed_for", { name: file.name }),
        );
        skipped++;
      }
    }
    qc.invalidateQueries({ queryKey: ["vendor", vendorId, "portfolio"] });
    if (added > 0) {
      toast.success(t("vendor_manage.photos_added", { count: added }));
    }
    if (skipped > 0 && added === 0) {
      toast.error(t("vendor_manage.no_photos_uploaded"));
    }
  };

  const remove = async (id: string) => {
    try {
      await vendorsApi.deletePortfolioItem(id);
      qc.invalidateQueries({ queryKey: ["vendor", vendorId, "portfolio"] });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t("vendor_manage.delete_failed"));
    }
  };

  return (
    <Card className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold">{t("vendor_manage.portfolio_title")}</h2>
          <p className="text-xs text-muted-foreground">
            {t("vendor_manage.photos_count", { count: items.length })}
          </p>
        </div>
        <label
          className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground hover:bg-primary/90 ${
            uploading ? "pointer-events-none opacity-60" : ""
          }`}
        >
          <Plus className="h-4 w-4" />
          {uploading ? t("vendor_manage.uploading") : t("vendor_manage.add_photos")}
          <input
            type="file"
            multiple
            accept="image/*"
            className="hidden"
            onChange={(e) => void onPick(e.target.files)}
          />
        </label>
      </div>

      {portfolioQ.isLoading ? (
        <div className="flex h-32 items-center justify-center">
          <LoadingSpinner />
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
          <ImageIcon className="mx-auto mb-2 h-6 w-6 opacity-60" />
          {t("vendor_manage.portfolio_empty")}
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          {items.map((p) => (
            <div
              key={p.id}
              className="group relative aspect-square overflow-hidden rounded-lg bg-muted"
            >
              {p.image_url && (
                <img
                  src={p.image_url}
                  alt={p.caption ?? ""}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              )}
              <button
                type="button"
                onClick={() => void remove(p.id)}
                className="absolute right-1 top-1 inline-flex h-7 w-7 items-center justify-center rounded-full bg-background/90 text-destructive opacity-0 shadow transition group-hover:opacity-100"
                aria-label={t("vendor_manage.delete_photo")}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

/* ------------------------------ Services ------------------------------ */

function ServicesManager({ vendorId }: { vendorId: string }) {
  const { t } = useTranslation("common");
  const qc = useQueryClient();
  const servicesQ = useQuery({
    queryKey: ["vendor", vendorId, "services"],
    queryFn: () => vendorsApi.services(vendorId),
  });

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");

  const add = useMutation({
    mutationFn: async () => {
      if (name.trim().length < 2) throw new Error(t("vendor_manage.service_name_required"));
      const p = Number(price);
      if (!Number.isFinite(p) || p < 0) throw new Error(t("vendor_manage.invalid_price"));
      return vendorsApi.addService({
        vendor_id: vendorId,
        name: name.trim(),
        description: description.trim() || null,
        price: p,
        duration: null,
      });
    },
    onSuccess: () => {
      setName("");
      setPrice("");
      setDescription("");
      qc.invalidateQueries({ queryKey: ["vendor", vendorId, "services"] });
      toast.success(t("vendor_manage.service_added"));
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : t("vendor_manage.add_failed")),
  });

  const remove = async (id: string) => {
    try {
      await vendorsApi.deleteService(id);
      qc.invalidateQueries({ queryKey: ["vendor", vendorId, "services"] });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t("vendor_manage.delete_failed"));
    }
  };

  const services = servicesQ.data ?? [];

  return (
    <div className="space-y-3">
      <Card className="space-y-3">
        <h2 className="text-sm font-semibold">{t("vendor_manage.add_service")}</h2>
        <Input
          label={t("vendor_manage.service_name")}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <div className="grid grid-cols-2 gap-2">
          <Input
            label={t("vendor_manage.service_price")}
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </div>
        <TextArea
          label={t("vendor_manage.description")}
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <div className="flex justify-end">
          <Button onClick={() => add.mutate()} isLoading={add.isPending} size="sm">
            <Plus className="me-1 h-4 w-4" /> {t("vendor_manage.add_service_btn")}
          </Button>
        </div>
      </Card>

      <Card>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold">{t("vendor_manage.services_title")}</h2>
          <span className="text-xs text-muted-foreground">{services.length}</span>
        </div>
        {services.length === 0 ? (
          <p className="py-4 text-center text-xs text-muted-foreground">
            <Layers className="mx-auto mb-1 h-5 w-5 opacity-60" />
            {t("vendor_manage.services_empty")}
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {services.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-2 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{s.name}</p>
                  {s.description && (
                    <p className="truncate text-xs text-muted-foreground">
                      {s.description}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {s.price != null && (
                    <span className="text-sm font-semibold text-primary">
                      {Number(s.price).toLocaleString()}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => void remove(s.id)}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full text-destructive hover:bg-destructive/10"
                    aria-label={t("vendor_manage.delete_service")}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
