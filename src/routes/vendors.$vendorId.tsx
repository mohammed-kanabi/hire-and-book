import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { queryOptions, useQuery } from "@tanstack/react-query";
import {
  Award,
  CalendarCheck,
  CheckCircle2,
  Heart,
  MapPin,
  MessageCircle,
  Quote,
  Share2,
  ShieldCheck,
  Briefcase,
  Star,
  GitCompareArrows,
  Check,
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
} from "@/features/vendors";
import { vendorsApi } from "@/features/vendors";
import { useCompareList } from "@/hooks/useCompareList";

const vendorQueryOptions = (id: string) =>
  queryOptions({
    queryKey: ["vendors", "detail", id],
    queryFn: () => vendorsApi.get(id),
  });

export const Route = createFileRoute("/vendors/$vendorId")({
  loader: ({ params, context }) =>
    context.queryClient.ensureQueryData(vendorQueryOptions(params.vendorId)),
  head: ({ loaderData, params }) => {
    const vendor = loaderData;
    const name = vendor?.business_name ?? "Vendor";
    const description = vendor?.description
      ? `${vendor.description.slice(0, 155)}${vendor.description.length > 155 ? "..." : ""}`
      : `View ${name} on Silav Weddings and book trusted wedding vendors.`;
    return {
      meta: [
        { title: `${name} — Silav Weddings` },
        { name: "description", content: description },
        { property: "og:title", content: `${name} — Silav Weddings` },
        { property: "og:description", content: description },
        { property: "og:type", content: "profile" },
        { property: "og:url", content: `https://silavweddings.com/vendors/${params.vendorId}` },
      ],
      links: [
        { rel: "canonical", href: `https://silavweddings.com/vendors/${params.vendorId}` },
      ],
    };
  },
  errorComponent: ({ error }) => (
    <div role="alert" className="p-8 text-center text-sm text-muted-foreground">
      Failed to load vendor: {error.message}
    </div>
  ),
  notFoundComponent: () => <div className="p-8 text-center">Vendor not found.</div>,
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
  const { data: packages } = useQuery({
    queryKey: ["vendor", vendorId, "packages", "active"],
    queryFn: () => vendorsApi.activePackages(vendorId),
  });
  const compare = useCompareList();
  const [lightbox, setLightbox] = useState<string | null>(null);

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
  const initial = vendor.business_name.charAt(0).toUpperCase();

  const sections = [
    { id: "about", label: t("profile.about") },
    { id: "packages", label: t("package_booking.packages_title", { ns: "common" }) },
    { id: "services", label: t("profile.services") },
    { id: "portfolio", label: t("profile.portfolio") },
    { id: "reviews", label: t("profile.reviews") },
  ];

  return (
    <AppShell>
      <div className="space-y-10">


        {/* HERO — editorial split */}
        <section className="relative">
          <div className="relative h-[42vh] min-h-[320px] w-full overflow-hidden rounded-[2rem] border border-border/60 bg-gradient-to-br from-muted via-muted/60 to-muted/30 shadow-xl">
            {vendor.cover_image_url ? (
              <img
                src={vendor.cover_image_url}
                alt={vendor.business_name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[12rem] font-bold text-muted-foreground/20">
                {initial}
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/30 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-background/40 via-transparent to-transparent" />

            {/* Top badges */}
            <div className="absolute right-5 top-5 flex flex-wrap items-center gap-2">
              {vendor.is_featured && (
                <span className="inline-flex items-center gap-1 rounded-full bg-primary/95 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-primary-foreground shadow-lg backdrop-blur">
                  <Award className="h-3 w-3" />
                  {t("card.featured")}
                </span>
              )}
              {vendor.verification_status === "approved" && (
                <span className="inline-flex items-center gap-1 rounded-full bg-background/95 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-foreground shadow-lg backdrop-blur">
                  <ShieldCheck className="h-3 w-3 text-emerald-600" />
                  {t("card.verified")}
                </span>
              )}
            </div>
          </div>

          {/* Floating identity card */}
          <div className="relative z-10 -mt-24 px-4 sm:-mt-20 sm:px-8">
            <div className="rounded-3xl border border-border/60 bg-card/95 p-6 shadow-2xl backdrop-blur-md sm:p-8">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                <div className="flex items-end gap-5">
                  {/* Avatar mark */}
                  <div className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border-4 border-card bg-gradient-to-br from-primary/30 via-primary/10 to-accent shadow-lg sm:h-28 sm:w-28">
                    {vendor.cover_image_url ? (
                      <img
                        src={vendor.cover_image_url}
                        alt=""
                        className="h-full w-full rounded-xl object-cover"
                      />
                    ) : (
                      <span className="text-4xl font-bold text-primary">{initial}</span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-primary">
                      {t(`business_types.${vendor.business_type}`)}
                    </p>
                    <h1 className="mt-1.5 truncate text-3xl font-bold tracking-tight sm:text-4xl">
                      {vendor.business_name}
                    </h1>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                        <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                        {rating.toFixed(1)}
                        <span className="font-normal text-muted-foreground">
                          ({vendor.total_reviews ?? 0})
                        </span>
                      </span>
                      {location && (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5" />
                          {location}
                        </span>
                      )}
                      {minPrice != null && (
                        <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                          <Briefcase className="h-3.5 w-3.5 text-primary" />
                          {t("profile.from_price", {
                            amount: minPrice.toLocaleString(),
                          })}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    aria-label={t("profile.save")}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-input bg-background transition-colors hover:bg-accent hover:text-rose-600"
                  >
                    <Heart className="h-4 w-4" />
                  </button>
                  <button
                    aria-label={t("profile.share")}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-input bg-background transition-colors hover:bg-accent"
                  >
                    <Share2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => compare.toggle(vendor.id)}
                    aria-label={compare.has(vendor.id) ? "Remove from compare" : "Add to compare"}
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-full border transition-colors ${
                      compare.has(vendor.id)
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-input bg-background hover:bg-accent"
                    }`}
                  >
                    <GitCompareArrows className="h-4 w-4" />
                  </button>
                  <Link
                    to="/messages"
                    search={{ vendorId: vendor.id }}
                    className="inline-flex h-11 items-center gap-2 rounded-full border border-input bg-background px-5 text-sm font-semibold transition-colors hover:bg-accent"
                  >
                    <MessageCircle className="h-4 w-4" />
                    {t("profile.message_vendor")}
                  </Link>
                  <Link
                    to="/bookings/new"
                    search={{ vendorId: vendor.id }}
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-md transition-all hover:bg-primary/90 hover:shadow-lg"
                  >
                    <CalendarCheck className="h-4 w-4" />
                    {t("profile.request_booking")}
                  </Link>
                </div>
              </div>

              {/* Stats strip inside card */}
              <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border/60 bg-border/60 sm:grid-cols-4">
                <Stat label="Rating" value={rating.toFixed(1)} sub={`${vendor.total_reviews ?? 0} reviews`} />
                <Stat label="Services" value={String(services?.length ?? 0)} sub={minPrice != null ? `from ${minPrice.toLocaleString()}` : "—"} />
                <Stat label="Portfolio" value={String(portfolio?.length ?? 0)} sub="photos" />
                <Stat label="Open dates" value={String(available.length)} sub="available" />
              </div>
            </div>
          </div>
        </section>

        {/* Sticky section nav */}
        <nav className="sticky top-16 z-20 -mx-4 overflow-x-auto border-y border-border/60 bg-background/85 backdrop-blur-md sm:mx-0 sm:rounded-full sm:border">
          <ul className="flex min-w-max items-center gap-1 px-3 py-2 sm:justify-center">
            {sections.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="inline-flex items-center rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* MAIN GRID */}
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-8 lg:col-span-2">
            {/* About */}
            <Section id="about" title={t("profile.about")}>
              {vendor.description ? (
                <div className="relative">
                  <Quote className="absolute -left-1 -top-2 h-8 w-8 text-primary/15" />
                  <p className="relative whitespace-pre-wrap pl-8 text-[15px] leading-relaxed text-foreground/85">
                    {vendor.description}
                  </p>
                </div>
              ) : (
                <EmptyHint message={t("profile.no_description")} />
              )}
            </Section>

            {/* Packages */}
            {packages && packages.length > 0 && (
              <Section id="packages" title={t("package_booking.packages_title", { ns: "common" })}>
                <div className="grid gap-3 sm:grid-cols-3">
                  {packages.map((p, idx) => {
                    const features = Array.isArray(p.features) ? (p.features as string[]) : [];
                    const isFeatured = idx === 1 && packages.length >= 2;
                    return (
                      <div
                        key={p.id}
                        className={`relative rounded-2xl border p-5 ${
                          isFeatured
                            ? "border-primary bg-primary/5 shadow-md"
                            : "border-border/60 bg-background"
                        }`}
                      >
                        {isFeatured && (
                          <span className="absolute -top-2 left-4 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary-foreground">
                            {t("package_booking.popular", { ns: "common" })}
                          </span>
                        )}

                        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                          {t(`package_booking.tier_${p.tier.toLowerCase()}` as never, { ns: "common", defaultValue: p.tier })}
                        </p>
                        <p className="mt-1 text-base font-bold">{p.name}</p>
                        <p className="mt-2 text-2xl font-bold text-primary">
                          {p.currency} {Number(p.price).toLocaleString()}
                        </p>
                        {p.description && (
                          <p className="mt-1 text-xs text-muted-foreground">
                            {p.description}
                          </p>
                        )}
                        {features.length > 0 && (
                          <ul className="mt-3 space-y-1.5">
                            {features.map((f, i) => (
                              <li key={i} className="flex items-start gap-1.5 text-xs">
                                <Check className="mt-0.5 h-3 w-3 text-emerald-600" />
                                <span>{f}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                        <Link
                          to="/bookings/new"
                          search={{ vendorId: vendor.id, packageId: p.id }}
                          className={`mt-4 inline-flex h-9 w-full items-center justify-center rounded-lg text-xs font-semibold ${
                            isFeatured
                              ? "bg-primary text-primary-foreground"
                              : "border border-input hover:bg-accent"
                          }`}
                        >
                          {t("package_booking.choose_plan", { ns: "common" })}
                        </Link>

                      </div>
                    );
                  })}
                </div>
              </Section>
            )}

            {/* Services */}
            <Section id="services" title={t("profile.services")}>
              {services && services.length > 0 ? (
                <ul className="grid gap-3 sm:grid-cols-2">
                  {services.map((s) => (
                    <li
                      key={s.id}
                      className="group relative overflow-hidden rounded-2xl border border-border/60 bg-gradient-to-br from-background to-muted/30 p-5 transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-lg"
                    >
                      <div className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-gradient-to-r from-primary to-primary/40 transition-transform duration-300 group-hover:scale-x-100" />
                      <div className="flex items-start justify-between gap-3">
                        <p className="font-semibold leading-tight">{s.name}</p>
                        <span className="shrink-0 rounded-full bg-primary/10 px-3 py-1 text-sm font-bold text-primary">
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
            <Section id="portfolio" title={t("profile.portfolio")}>
              {portfolio && portfolio.length > 0 ? (
                <div className="grid grid-cols-2 grid-rows-2 gap-2 sm:grid-cols-4 sm:gap-3">
                  {portfolio.slice(0, 7).map((p, idx) => {
                    const span =
                      idx === 0
                        ? "col-span-2 row-span-2"
                        : idx === 3
                          ? "col-span-2 row-span-1"
                          : "col-span-1 row-span-1";
                    return (
                      <button
                        type="button"
                        key={p.id}
                        onClick={() => setLightbox(p.image_url)}
                        className={`group relative overflow-hidden rounded-2xl border border-border/60 bg-muted ${span}`}
                      >
                        <img
                          src={p.image_url}
                          alt={p.caption ?? ""}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                        {p.caption && (
                          <span className="absolute inset-x-0 bottom-0 translate-y-full p-3 text-left text-xs font-medium text-white transition-transform duration-300 group-hover:translate-y-0">
                            {p.caption}
                          </span>
                        )}
                      </button>
                    );
                  })}
                  {portfolio.length > 7 && (
                    <div className="col-span-1 flex items-center justify-center rounded-2xl border border-dashed border-border/60 bg-muted/30 text-sm font-medium text-muted-foreground">
                      +{portfolio.length - 7}
                    </div>
                  )}
                </div>
              ) : (
                <EmptyHint message={t("profile.no_portfolio")} />
              )}
            </Section>

            {/* Reviews */}
            <Section
              id="reviews"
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
                <ul className="grid gap-4 sm:grid-cols-2">
                  {reviews.map((r) => (
                    <li
                      key={r.id}
                      className="relative rounded-2xl border border-border/60 bg-gradient-to-br from-card to-muted/20 p-5"
                    >
                      <Quote className="absolute right-4 top-4 h-6 w-6 text-primary/15" />
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${
                              i < r.rating
                                ? "fill-amber-400 text-amber-400"
                                : "text-muted-foreground/25"
                            }`}
                          />
                        ))}
                      </div>
                      {r.title && (
                        <p className="mt-2.5 font-semibold leading-snug">
                          {r.title}
                        </p>
                      )}
                      {r.content && (
                        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                          {r.content}
                        </p>
                      )}
                      <p className="mt-3 text-xs text-muted-foreground">
                        {new Date(r.created_at).toLocaleDateString(undefined, {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyHint message={t("profile.no_reviews")} />
              )}
            </Section>
          </div>

          {/* Sidebar */}
          <aside>
            <div className="sticky top-32 space-y-5">
              {/* Booking card */}
              <div className="overflow-hidden rounded-3xl border border-border/60 bg-card shadow-lg">
                <div className="relative overflow-hidden border-b border-border/60 bg-gradient-to-br from-primary/15 via-primary/5 to-card p-6">
                  <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-primary/10 blur-2xl" />
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                    {minPrice != null ? "Starting from" : "Get a quote"}
                  </p>
                  <div className="mt-1.5 flex items-baseline gap-1.5">
                    <p className="text-4xl font-bold tracking-tight">
                      {minPrice != null ? minPrice.toLocaleString() : "—"}
                    </p>
                    {minPrice != null && (
                      <span className="text-sm text-muted-foreground">/ service</span>
                    )}
                  </div>
                  <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-background/70 px-2.5 py-1 text-xs backdrop-blur">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    <span className="font-semibold">{rating.toFixed(1)}</span>
                    <span className="text-muted-foreground">
                      · {vendor.total_reviews ?? 0} reviews
                    </span>
                  </div>
                </div>
                <div className="space-y-2 p-5">
                  <Link
                    to="/bookings/new"
                    search={{ vendorId: vendor.id }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 hover:shadow-md"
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
                  <div className="flex items-center justify-center gap-1.5 pt-2 text-xs text-muted-foreground">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    Free cancellation · Secure booking
                  </div>
                </div>
              </div>

              {/* Availability */}
              <div className="rounded-3xl border border-border/60 bg-card p-6 shadow-sm">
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
                        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                          {t("profile.available_dates")}
                        </p>
                        <ul className="flex flex-wrap gap-1.5">
                          {available.map((a) => (
                            <li
                              key={a.id}
                              className="rounded-lg bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300"
                            >
                              {a.date}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {unavailable.length > 0 && (
                      <div>
                        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-rose-700 dark:text-rose-400">
                          {t("profile.unavailable_dates")}
                        </p>
                        <ul className="flex flex-wrap gap-1.5">
                          {unavailable.map((a) => (
                            <li
                              key={a.id}
                              className="rounded-lg bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-700 line-through dark:text-rose-300"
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
                <div className="rounded-3xl border border-border/60 bg-card p-6 shadow-sm">
                  <h2 className="mb-3 flex items-center gap-2 text-base font-semibold">
                    <MapPin className="h-4 w-4 text-primary" />
                    Location
                  </h2>
                  <p className="text-sm text-muted-foreground">{location}</p>
                  <div className="mt-4 flex aspect-[4/3] items-center justify-center rounded-xl border border-dashed border-border/60 bg-gradient-to-br from-muted/40 to-muted/10 text-xs text-muted-foreground">
                    <MapPin className="mr-1.5 h-4 w-4" />
                    Map preview
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>

      {/* Lightbox */}
      {lightbox && (
        <button
          type="button"
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-6 backdrop-blur"
        >
          <img
            src={lightbox}
            alt=""
            className="max-h-full max-w-full rounded-2xl object-contain shadow-2xl"
          />
        </button>
      )}
    </AppShell>
  );
}

function Section({
  id,
  title,
  right,
  children,
}: {
  id?: string;
  title: React.ReactNode;
  right?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className="scroll-mt-32 rounded-3xl border border-border/60 bg-card p-6 shadow-sm sm:p-8"
    >
      <header className="mb-5 flex items-center justify-between gap-3">
        <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
          {title}
        </h2>
        {right}
      </header>
      {children}
    </section>
  );
}

function Stat({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="bg-card p-4 text-center">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 text-2xl font-bold tracking-tight">{value}</p>
      <p className="text-[11px] text-muted-foreground">{sub}</p>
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
