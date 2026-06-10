import { useEffect, useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import { CalendarIcon, Check, Loader2 } from "lucide-react";

import { format } from "date-fns";

import { AppShell } from "@/components/layout/AppShell";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { checkRateLimit } from "@/lib/rateLimit";

const searchSchema = z.object({
  vendorId: z.string().optional(),
  packageId: z.string().optional(),
});

export const Route = createFileRoute("/_authenticated/bookings/new")({
  validateSearch: searchSchema,
  component: BookingsNewPage,
});

type VendorRow = { id: string; business_name: string };
type ServiceRow = { id: string; name: string; price: number; vendor_id: string };
type PackageRow = {
  id: string;
  name: string;
  tier: string;
  price: number;
  currency: string;
  description: string | null;
  features: unknown;
};

function BookingsNewPage() {
  const { t } = useTranslation("common");
  const { vendorId: initialVendor, packageId: initialPackage } = Route.useSearch();
  const navigate = useNavigate();


  const [vendors, setVendors] = useState<VendorRow[]>([]);
  const [services, setServices] = useState<ServiceRow[]>([]);
  const [packages, setPackages] = useState<PackageRow[]>([]);
  const [vendorId, setVendorId] = useState<string>(initialVendor ?? "");
  const [serviceId, setServiceId] = useState<string>("");
  const [packageId, setPackageId] = useState<string>(initialPackage ?? "");
  const [date, setDate] = useState<string>("");
  const [time, setTime] = useState<string>("10:00");
  const [notes, setNotes] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const { data } = await supabase
        .from("vendors")
        .select("id, business_name")
        .eq("verification_status", "approved")
        .order("business_name");
      setVendors(data ?? []);
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    if (!vendorId) {
      setServices([]);
      setPackages([]);
      setServiceId("");
      setPackageId("");
      return;
    }
    (async () => {
      const [{ data: svc }, { data: pkg }] = await Promise.all([
        supabase
          .from("vendor_services")
          .select("id, name, price, vendor_id")
          .eq("vendor_id", vendorId)
          .order("name"),
        supabase
          .from("vendor_packages")
          .select("id, name, tier, price, currency, description, features")
          .eq("vendor_id", vendorId)
          .eq("is_active", true)
          .order("sort_order"),
      ]);
      setServices(svc ?? []);
      setPackages((pkg as PackageRow[]) ?? []);
      setServiceId("");
      // keep initial package selection if it belongs to this vendor
      if (initialPackage && (pkg ?? []).some((p) => p.id === initialPackage)) {
        setPackageId(initialPackage);
      } else {
        setPackageId("");
      }
    })();
  }, [vendorId, initialPackage]);

  const selectedService = useMemo(
    () => services.find((s) => s.id === serviceId),
    [services, serviceId],
  );
  const selectedPackage = useMemo(
    () => packages.find((p) => p.id === packageId),
    [packages, packageId],
  );

  const packageFeatures = useMemo(() => {
    if (!selectedPackage) return [] as string[];
    return Array.isArray(selectedPackage.features)
      ? (selectedPackage.features as string[])
      : [];
  }, [selectedPackage]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!vendorId || !date) {
      toast.error("Please choose a vendor and date");
      return;
    }
    setSubmitting(true);
    const { data: userRes } = await supabase.auth.getUser();
    const user = userRes.user;
    if (!user) {
      toast.error("You must be signed in");
      setSubmitting(false);
      return;
    }
    if (!(await checkRateLimit("booking_create"))) {
      setSubmitting(false);
      return;
    }
    const eventAt = new Date(`${date}T${time || "10:00"}:00`).toISOString();
    // Package wins over service for pricing & service details
    const total = selectedPackage
      ? Number(selectedPackage.price)
      : selectedService
      ? Number(selectedService.price)
      : 0;
    const tierLabel = selectedPackage
      ? t(`package_booking.tier_${selectedPackage.tier.toLowerCase()}` as never, {
          defaultValue: selectedPackage.tier,
        })
      : "";
    const composedNotes = selectedPackage
      ? [
          t("package_booking.notes_package", {
            tier: tierLabel,
            name: selectedPackage.name,
            currency: selectedPackage.currency,
            price: Number(selectedPackage.price).toLocaleString(),
          }),
          packageFeatures.length
            ? `${t("package_booking.notes_includes")}\n• ${packageFeatures.join("\n• ")}`
            : null,
          notes?.trim() ? `\n${t("package_booking.notes_customer")}\n${notes.trim()}` : null,
        ]
          .filter(Boolean)
          .join("\n")
      : notes || null;

    const { data, error } = await supabase
      .from("bookings")
      .insert({
        customer_id: user.id,
        vendor_id: vendorId,
        service_id: selectedPackage ? null : serviceId || null,
        package_id: selectedPackage?.id ?? null,
        event_date: eventAt,
        notes: composedNotes,
        total_price: total,
      } as never)
      .select("id")
      .single();
    setSubmitting(false);
    if (error) {
      if (error.code === "23505") {
        toast.error(t("new_booking.duplicate"));
      } else {
        toast.error(error.message);
      }
      return;
    }
    toast.success(t("new_booking.sent"));
    navigate({ to: "/bookings/$bookingId", params: { bookingId: data.id } });
  }

  return (
    <AppShell withSidebar>
      <div className="mx-auto w-full max-w-2xl space-y-6 p-4 md:p-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t("new_booking.title")}</h1>
          <p className="text-sm text-muted-foreground">
            {t("new_booking.subtitle")}
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("new_booking.details")}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="vendor">{t("new_booking.vendor")}</Label>
                <Select value={vendorId} onValueChange={setVendorId} disabled={loading}>
                  <SelectTrigger id="vendor">
                    <SelectValue placeholder={loading ? t("new_booking.loading") : t("new_booking.select_vendor")} />
                  </SelectTrigger>
                  <SelectContent>
                    {vendors.map((v) => (
                      <SelectItem key={v.id} value={v.id}>
                        {v.business_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {packages.length > 0 && (
                <div className="space-y-2">
                  <Label>{t("package_booking.package")}</Label>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {packages.map((p) => {
                      const active = p.id === packageId;
                      return (
                        <button
                          type="button"
                          key={p.id}
                          onClick={() => setPackageId(active ? "" : p.id)}
                          className={`rounded-xl border p-3 text-left transition ${
                            active
                              ? "border-primary bg-primary/5 ring-2 ring-primary"
                              : "border-border/60 hover:border-primary/40"
                          }`}
                        >
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                            {t(`package_booking.tier_${p.tier.toLowerCase()}` as never, { defaultValue: p.tier })}
                          </p>
                          <p className="mt-0.5 text-sm font-semibold">{p.name}</p>
                          <p className="mt-1 text-base font-bold text-primary">
                            {p.currency} {Number(p.price).toLocaleString()}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                  {selectedPackage && packageFeatures.length > 0 && (
                    <div className="rounded-lg border bg-muted/30 p-3">
                      <p className="mb-1.5 text-xs font-semibold">{t("package_booking.included")}</p>
                      <ul className="space-y-1">
                        {packageFeatures.map((f, i) => (
                          <li key={i} className="flex items-start gap-1.5 text-xs">
                            <Check className="mt-0.5 h-3 w-3 text-emerald-600" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="service">
                  {selectedPackage ? t("package_booking.service_locked") : t("new_booking.service_optional")}
                </Label>
                <Select
                  value={serviceId}
                  onValueChange={setServiceId}
                  disabled={!vendorId || services.length === 0 || !!selectedPackage}
                >
                  <SelectTrigger id="service">
                    <SelectValue
                      placeholder={
                        !vendorId
                          ? t("new_booking.choose_vendor_first")
                          : services.length === 0
                          ? t("new_booking.no_services")
                          : t("new_booking.select_service")
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {services.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name} — ${Number(s.price).toFixed(2)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="date">
                    <CalendarIcon className="mr-1 inline h-4 w-4" />
                    {t("new_booking.date")}
                  </Label>
                  <Input
                    id="date"
                    type="date"
                    value={date}
                    min={format(new Date(), "yyyy-MM-dd")}
                    onChange={(e) => setDate(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="time">{t("new_booking.time")}</Label>
                  <Input
                    id="time"
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">{t("new_booking.notes")}</Label>
                <Textarea
                  id="notes"
                  rows={4}
                  placeholder={t("new_booking.notes_placeholder")}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              {(selectedPackage || selectedService) && (
                <div className="flex items-center justify-between rounded-lg border bg-primary/5 px-3 py-2 text-sm">
                  <span className="font-medium">
                    {selectedPackage
                      ? t("package_booking.summary", {
                          tier: t(`package_booking.tier_${selectedPackage.tier.toLowerCase()}` as never, { defaultValue: selectedPackage.tier }),
                          name: selectedPackage.name,
                        })
                      : selectedService?.name}
                  </span>
                  <span className="font-bold text-primary">
                    {selectedPackage
                      ? `${selectedPackage.currency} ${Number(selectedPackage.price).toLocaleString()}`
                      : `$${Number(selectedService?.price ?? 0).toFixed(2)}`}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between gap-3 pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => navigate({ to: "/bookings" })}
                >
                  {t("new_booking.cancel")}
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {t("new_booking.send")}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
