import { createFileRoute, Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { CalendarCheck, ExternalLink, MapPin, MessageCircle } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/common/Card";
import { Badge } from "@/components/common/Badge";
import { Rating } from "@/components/common/Rating";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import {
  useVendor,
  useVendorAvailability,
  useVendorPortfolio,
  useVendorReviewsPreview,
  useVendorServices,
} from "@/services/queries/useVendors";

export const Route = createFileRoute("/vendors/$vendorId")({
  head: () => ({ meta: [{ title: "Vendor — Evently" }] }),
  component: VendorProfilePage,
});

function VendorProfilePage() {
  const { t } = useTranslation("vendors");
  const { vendorId } = Route.useParams();
  const { data: vendor, isLoading } = useVendor(vendorId);
  const { data: services } = useVendorServices(vendorId);
  const { data: portfolio } = useVendorPortfolio(vendorId);
  const { data: availability } = useVendorAvailability(vendorId);
  const { data: reviews } = useVendorReviewsPreview(vendorId);

  if (isLoading) {
    return (
      <AppShell>
        <div className="flex justify-center py-16">
          <LoadingSpinner />
        </div>
      </AppShell>
    );
  }
  if (!vendor) {
    return (
      <AppShell>
        <EmptyState title="Vendor not found" />
      </AppShell>
    );
  }

  const minPrice =
    services && services.length > 0
      ? Math.min(...services.map((s) => Number(s.price) || 0))
      : null;

  const available = availability?.filter((a) => a.is_available) ?? [];
  const unavailable = availability?.filter((a) => !a.is_available) ?? [];

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header */}
        <Card className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <h1 className="text-3xl font-bold tracking-tight">
                {vendor.business_name}
              </h1>
              <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                <Badge variant="secondary">
                  {t(`business_types.${vendor.business_type}`)}
                </Badge>
                {vendor.city && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {[vendor.city, vendor.state, vendor.country]
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                )}
              </div>
              <Rating
                value={Number(vendor.rating) || 0}
                showValue
                count={vendor.total_reviews}
              />
              {minPrice != null && (
                <p className="text-sm text-muted-foreground">
                  {t("profile.from_price", { amount: minPrice })}
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                to="/bookings/new"
                search={{ vendorId: vendor.id }}
                className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                <CalendarCheck className="me-2 h-4 w-4" />
                {t("profile.request_booking")}
              </Link>
              <Link
                to="/messages"
                search={{ vendorId: vendor.id }}
                className="inline-flex h-10 items-center justify-center rounded-md border border-input bg-background px-4 text-sm font-medium hover:bg-accent"
              >
                <MessageCircle className="me-2 h-4 w-4" />
                {t("profile.message_vendor")}
              </Link>
            </div>
          </div>
        </Card>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Card className="p-6">
              <h2 className="mb-3 text-xl font-semibold">{t("profile.about")}</h2>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                {vendor.description || t("profile.no_description")}
              </p>
              {vendor.website && (
                <a
                  href={vendor.website}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-1 text-sm text-primary hover:underline"
                >
                  {t("profile.website")} <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </Card>

            <Card className="p-6">
              <h2 className="mb-4 text-xl font-semibold">{t("profile.services")}</h2>
              {services && services.length > 0 ? (
                <ul className="divide-y divide-border">
                  {services.map((s) => (
                    <li
                      key={s.id}
                      className="flex items-start justify-between gap-3 py-3"
                    >
                      <div>
                        <p className="font-medium">{s.name}</p>
                        {s.description && (
                          <p className="text-sm text-muted-foreground">
                            {s.description}
                          </p>
                        )}
                        {s.duration && (
                          <p className="mt-1 text-xs text-muted-foreground">
                            {s.duration}
                          </p>
                        )}
                      </div>
                      <span className="font-semibold text-primary">
                        {Number(s.price).toLocaleString()}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {t("profile.no_services")}
                </p>
              )}
            </Card>

            <Card className="p-6">
              <h2 className="mb-4 text-xl font-semibold">{t("profile.portfolio")}</h2>
              {portfolio && portfolio.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {portfolio.map((p) => (
                    <figure key={p.id} className="overflow-hidden rounded-lg border border-border">
                      <img
                        src={p.image_url}
                        alt={p.caption ?? ""}
                        loading="lazy"
                        className="aspect-square w-full object-cover"
                      />
                      {p.caption && (
                        <figcaption className="px-2 py-1 text-xs text-muted-foreground">
                          {p.caption}
                        </figcaption>
                      )}
                    </figure>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {t("profile.no_portfolio")}
                </p>
              )}
            </Card>

            <Card className="p-6">
              <h2 className="mb-4 text-xl font-semibold">{t("profile.reviews")}</h2>
              {reviews && reviews.length > 0 ? (
                <ul className="space-y-4">
                  {reviews.map((r) => (
                    <li key={r.id} className="border-b border-border pb-3 last:border-0">
                      <div className="flex items-center justify-between">
                        <Rating value={r.rating} size="sm" />
                        <span className="text-xs text-muted-foreground">
                          {new Date(r.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      {r.title && <p className="mt-1 font-medium">{r.title}</p>}
                      {r.content && (
                        <p className="text-sm text-muted-foreground">{r.content}</p>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {t("profile.no_reviews")}
                </p>
              )}
            </Card>
          </div>

          <Card className="h-fit p-6">
            <h2 className="mb-4 text-xl font-semibold">{t("profile.availability")}</h2>
            {(available.length === 0 && unavailable.length === 0) ? (
              <p className="text-sm text-muted-foreground">
                {t("profile.no_availability")}
              </p>
            ) : (
              <div className="space-y-4 text-sm">
                {available.length > 0 && (
                  <div>
                    <p className="mb-1 font-medium text-foreground">
                      {t("profile.available_dates")}
                    </p>
                    <ul className="flex flex-wrap gap-1.5">
                      {available.map((a) => (
                        <li key={a.id}>
                          <Badge variant="secondary">{a.date}</Badge>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {unavailable.length > 0 && (
                  <div>
                    <p className="mb-1 font-medium text-foreground">
                      {t("profile.unavailable_dates")}
                    </p>
                    <ul className="flex flex-wrap gap-1.5">
                      {unavailable.map((a) => (
                        <li key={a.id}>
                          <Badge variant="destructive">{a.date}</Badge>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
