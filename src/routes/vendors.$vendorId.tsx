import { createFileRoute, Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import {
  ArrowLeft,
  Award,
  Briefcase,
  CalendarCheck,
  CheckCircle2,
  ExternalLink,
  Heart,
  MapPin,
  MessageCircle,
  Share2,
  ShieldCheck,
  Star,
} from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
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
  head: () => ({ meta: [{ title: "Vendor — Silav Weddings" }] }),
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
        <div className="flex justify-center py-24">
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

  const rating = Number(vendor.rating) || 0;
  const minPrice =
    services && services.length > 0
      ? Math.min(...services.map((s) => Number(s.price) || 0))
      : null;
  const available = availability?.filter((a) => a.is_available) ?? [];
  const unavailable = availability?.filter((a) => !a.is_available) ?? [];
  const location = [vendor.city, vendor.state, vendor.country]
    .filter(Boolean)
    .join(", ");

  return (
    <AppShell>
      <div className="space-y-8">
        {/* Back link */}
        <Link
          to="/vendors"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("page_title")}
        </Link>

        {/* HERO */}
        <section className="relative overflow-hidden rounded-3xl border border-border/60 bg-card shadow-sm">
          <div className="relative aspect-[21/9] w-full overflow-hidden bg-gradient-to-br from-muted via-muted/60 to-muted/30 sm:aspect-[21/8]">
            {vendor.cover_image_url ? (
              <img
                src={vendor.cover_image_url}
                alt={vendor.business_name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-7xl font-bold text-muted-foreground/30">
                {vendor.business_name.charAt(0)}
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

            {/* Top-right pills */}
            <div className="absolute right-4 top-4 flex flex-wrap items-center gap-2">
              {vendor.is_featured && (
                <span className="inline-flex items-center gap-1 rounded-full bg-primary/95 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-primary-foreground shadow-md backdrop-blur">
                  <Sparkles className="h-3 w-3" />
                  {t("card.featured")}
                </span>
              )}
              {vendor.verification_status === "approved" && (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-foreground shadow-md backdrop-blur">
                  <ShieldCheck className="h-3 w-3 text-emerald-600" />
                  {t("card.verified")}
                </span>
              )}
            </div>

            {/* Bottom overlay info */}
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-white/80">
                {t(`business_types.${vendor.business_type}`)}
              </p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-white drop-shadow sm:text-4xl md:text-5xl">
                {vendor.business_name}
              </h1>
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/90">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {rating.toFixed(1)}
                  <span className="text-white/70">
                    ({vendor.total_reviews ?? 0})
                  </span>
                </span>
                {location && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4" />
                    {location}
                  </span>
                )}
                {minPrice != null && (
                  <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-medium backdrop-blur">
                    {t("profile.from_price", { amount: minPrice.toLocaleString() })}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Action bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 bg-card px-6 py-4">
            <div className="flex flex-wrap items-center gap-2">
              <button className="inline-flex items-center gap-2 rounded-full border border-input bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent">
                <Heart className="h-4 w-4" />
                {t("profile.save")}
              </button>
              <button className="inline-flex items-center gap-2 rounded-full border border-input bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent">
                <Share2 className="h-4 w-4" />
                {t("profile.share")}
              </button>
              {vendor.website && (
                <a
                  href={vendor.website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-input bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent"
                >
                  <ExternalLink className="h-4 w-4" />
                  {t("profile.website")}
                </a>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                to="/messages"
                search={{ vendorId: vendor.id }}
                className="inline-flex items-center gap-2 rounded-full border border-input bg-background px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-accent"
              >
                <MessageCircle className="h-4 w-4" />
                {t("profile.message_vendor")}
              </Link>
              <Link
                to="/bookings/new"
                search={{ vendorId: vendor.id }}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 hover:shadow-md"
              >
                <CalendarCheck className="h-4 w-4" />
                {t("profile.request_booking")}
              </Link>
            </div>
          </div>
        </section>

        {/* Quick stats strip */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatTile
            label="Rating"
            value={rating.toFixed(1)}
            sub={`${vendor.total_reviews ?? 0} reviews`}
            icon={<Star className="h-4 w-4 fill-amber-400 text-amber-400" />}
          />
          <StatTile
            label="Services"
            value={String(services?.length ?? 0)}
            sub={minPrice != null ? `from ${minPrice.toLocaleString()}` : "—"}
            icon={<CheckCircle2 className="h-4 w-4 text-emerald-600" />}
          />
          <StatTile
            label="Portfolio"
            value={String(portfolio?.length ?? 0)}
            sub="photos"
            icon={<Sparkles className="h-4 w-4 text-primary" />}
          />
          <StatTile
            label="Availability"
            value={String(available.length)}
            sub="open dates"
            icon={<CalendarCheck className="h-4 w-4 text-primary" />}
          />
        </section>

        {/* MAIN GRID */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            {/* About */}
            <Section title={t("profile.about")}>
              <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-muted-foreground">
                {vendor.description || t("profile.no_description")}
              </p>
            </Section>

            {/* Services */}
            <Section title={t("profile.services")}>
              {services && services.length > 0 ? (
                <ul className="grid gap-3 sm:grid-cols-2">
                  {services.map((s) => (
                    <li
                      key={s.id}
                      className="group rounded-2xl border border-border/60 bg-background p-4 transition-all hover:border-primary/40 hover:shadow-md"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="font-semibold text-foreground">{s.name}</p>
                        <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-sm font-bold text-primary">
                          {Number(s.price).toLocaleString()}
                        </span>
                      </div>
                      {s.description && (
                        <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">
                          {s.description}
                        </p>
                      )}
                      {s.duration && (
                        <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                          <CalendarCheck className="h-3 w-3" />
                          {s.duration}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyHint message={t("profile.no_services")} />
              )}
            </Section>

            {/* Portfolio */}
            <Section title={t("profile.portfolio")}>
              {portfolio && portfolio.length > 0 ? (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {portfolio.map((p, idx) => (
                    <figure
                      key={p.id}
                      className={`group relative overflow-hidden rounded-xl border border-border/60 bg-muted ${
                        idx === 0 ? "col-span-2 row-span-2 aspect-square sm:aspect-[4/3]" : "aspect-square"
                      }`}
                    >
                      <img
                        src={p.image_url}
                        alt={p.caption ?? ""}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      {p.caption && (
                        <figcaption className="absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-black/80 to-transparent p-3 text-xs font-medium text-white transition-transform duration-300 group-hover:translate-y-0">
                          {p.caption}
                        </figcaption>
                      )}
                    </figure>
                  ))}
                </div>
              ) : (
                <EmptyHint message={t("profile.no_portfolio")} />
              )}
            </Section>

            {/* Reviews */}
            <Section
              title={t("profile.reviews")}
              right={
                vendor.total_reviews ? (
                  <span className="inline-flex items-center gap-1.5 text-sm">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    <span className="font-semibold">{rating.toFixed(1)}</span>
                    <span className="text-muted-foreground">
                      ({vendor.total_reviews})
                    </span>
                  </span>
                ) : null
              }
            >
              {reviews && reviews.length > 0 ? (
                <ul className="space-y-4">
                  {reviews.map((r) => (
                    <li
                      key={r.id}
                      className="rounded-2xl border border-border/60 bg-background p-4"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`h-4 w-4 ${
                                i < r.rating
                                  ? "fill-amber-400 text-amber-400"
                                  : "text-muted-foreground/30"
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {new Date(r.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      {r.title && (
                        <p className="mt-2 font-semibold text-foreground">
                          {r.title}
                        </p>
                      )}
                      {r.content && (
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                          {r.content}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyHint message={t("profile.no_reviews")} />
              )}
            </Section>
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            <div className="sticky top-24 space-y-6">
              {/* Booking card */}
              <div className="overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm">
                <div className="border-b border-border/60 bg-gradient-to-br from-primary/10 via-card to-card p-5">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    {minPrice != null ? "Starting from" : "Get a quote"}
                  </p>
                  <p className="mt-1 text-3xl font-bold text-foreground">
                    {minPrice != null ? minPrice.toLocaleString() : "—"}
                  </p>
                  <div className="mt-2 inline-flex items-center gap-1.5 text-sm">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    <span className="font-semibold">{rating.toFixed(1)}</span>
                    <span className="text-muted-foreground">
                      ({vendor.total_reviews ?? 0} reviews)
                    </span>
                  </div>
                </div>
                <div className="space-y-2 p-5">
                  <Link
                    to="/bookings/new"
                    search={{ vendorId: vendor.id }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/90"
                  >
                    <CalendarCheck className="h-4 w-4" />
                    {t("profile.request_booking")}
                  </Link>
                  <Link
                    to="/messages"
                    search={{ vendorId: vendor.id }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-input bg-background px-4 py-3 text-sm font-semibold transition-colors hover:bg-accent"
                  >
                    <MessageCircle className="h-4 w-4" />
                    {t("profile.message_vendor")}
                  </Link>
                </div>
              </div>

              {/* Availability */}
              <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-sm">
                <h2 className="mb-4 flex items-center gap-2 text-base font-semibold">
                  <CalendarCheck className="h-4 w-4 text-primary" />
                  {t("profile.availability")}
                </h2>
                {available.length === 0 && unavailable.length === 0 ? (
                  <EmptyHint message={t("profile.no_availability")} />
                ) : (
                  <div className="space-y-4 text-sm">
                    {available.length > 0 && (
                      <div>
                        <p className="mb-2 text-xs font-medium uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                          {t("profile.available_dates")}
                        </p>
                        <ul className="flex flex-wrap gap-1.5">
                          {available.map((a) => (
                            <li
                              key={a.id}
                              className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300"
                            >
                              {a.date}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {unavailable.length > 0 && (
                      <div>
                        <p className="mb-2 text-xs font-medium uppercase tracking-wider text-rose-700 dark:text-rose-400">
                          {t("profile.unavailable_dates")}
                        </p>
                        <ul className="flex flex-wrap gap-1.5">
                          {unavailable.map((a) => (
                            <li
                              key={a.id}
                              className="rounded-full bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-700 line-through dark:text-rose-300"
                            >
                              {a.date}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Location */}
              {location && (
                <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-sm">
                  <h2 className="mb-3 flex items-center gap-2 text-base font-semibold">
                    <MapPin className="h-4 w-4 text-primary" />
                    Location
                  </h2>
                  <p className="text-sm text-muted-foreground">{location}</p>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}

function Section({
  title,
  right,
  children,
}: {
  title: React.ReactNode;
  right?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-border/60 bg-card p-6 shadow-sm">
      <header className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
        {right}
      </header>
      {children}
    </section>
  );
}

function StatTile({
  label,
  value,
  sub,
  icon,
}: {
  label: string;
  value: string;
  sub: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border/60 bg-card p-4 shadow-sm">
      <div className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {icon}
        {label}
      </div>
      <p className="mt-2 text-2xl font-bold tracking-tight">{value}</p>
      <p className="text-xs text-muted-foreground">{sub}</p>
    </div>
  );
}

function EmptyHint({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-dashed border-border bg-muted/30 p-6 text-center text-sm text-muted-foreground">
      {message}
    </div>
  );
}
