import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useQuery } from "@tanstack/react-query";
import {
  Award,
  ArrowLeft,
  CalendarCheck,
  Check,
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
import { useTranslate } from "@/hooks/useTranslate";

const plannerQueryOptions = (id: string) =>
  queryOptions({
    queryKey: ["vendors", "detail", id],
    queryFn: () => vendorsApi.get(id),
  });

export const Route = createFileRoute("/event-planners/$plannerId")({
  loader: ({ params, context }) =>
    context.queryClient.ensureQueryData(plannerQueryOptions(params.plannerId)),
  head: ({ loaderData, params }) => {
    const planner = loaderData;
    const name = planner?.business_name ?? "Event Planner";
    const description = planner?.description
      ? `${planner.description.slice(0, 155)}${planner.description.length > 155 ? "..." : ""}`
      : `View ${name} on Silav Weddings and book your perfect event planner.`;
    return {
      meta: [
        { title: `${name} — Event Planner · Silav Weddings` },
        { name: "description", content: description },
        { property: "og:title", content: `${name} — Silav Weddings` },
        { property: "og:description", content: description },
        { property: "og:type", content: "profile" },
        { property: "og:url", content: `https://silavweddings.com/event-planners/${params.plannerId}` },
      ],
      links: [{ rel: "canonical", href: `https://silavweddings.com/event-planners/${params.plannerId}` }],
    };
  },
  errorComponent: ({ error }) => (
    <div role="alert" className="p-8 text-center text-sm text-muted-foreground">
      Failed to load event planner: {error.message}
    </div>
  ),
  notFoundComponent: () => <div className="p-8 text-center">Event planner not found.</div>,
  component: PlannerProfilePage,
});

function PlannerProfilePage() {
  const { t } = useTranslate("common");
  const { plannerId } = Route.useParams();
  const { data: planner, isLoading } = useVendor(plannerId);
  const { data: services } = useVendorServices(plannerId);
  const { data: portfolio } = useVendorPortfolio(plannerId);
  const { data: availability } = useVendorAvailability(plannerId);
  const { data: reviews } = useVendorReviewsPreview(plannerId);
  const { data: packages } = useQuery({
    queryKey: ["vendor", plannerId, "packages", "active"],
    queryFn: () => vendorsApi.activePackages(plannerId),
  });
  const compare = useCompareList();
  const [lightbox, setLightbox] = useState<string | null>(null);

  if (isLoading) {
    return (
      <AppShell>
        <div className="flex justify-center py-24"><LoadingSpinner /></div>
      </AppShell>
    );
  }
  if (!planner) {
    return (
      <AppShell>
        <EmptyState title={t("event_planner_detail.not_found")} />
      </AppShell>
    );
  }

  const rating = Number(planner.rating) || 0;
  const minPrice =
    services && services.length > 0
      ? Math.min(...services.map((s) => Number(s.price) || 0))
      : null;
  const available = availability?.filter((a) => a.is_available) ?? [];
  const location = [planner.city, planner.state, planner.country].filter(Boolean).join(", ");
  const initial = planner.business_name.charAt(0).toUpperCase();

  const sections = [
    { id: "about", label: t("event_planner_detail.about") },
    { id: "packages", label: t("package_booking.packages_title") },
    { id: "services", label: t("event_planner_detail.services") },
    { id: "portfolio", label: t("event_planner_detail.portfolio") },
    { id: "reviews", label: t("event_planner_detail.reviews") },
  ];

  return (
    <AppShell>
      <div className="space-y-10">
        {/* Back link */}
        <Link
          to="/event-planners"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> {t("event_planner_detail.all_planners")}
        </Link>

        {/* Hero */}
        <section className="relative">
          <div className="relative h-[42vh] min-h-[320px] w-full overflow-hidden rounded-[2rem] border border-border/60 bg-gradient-to-br from-muted via-muted/60 to-muted/30 shadow-xl">
            {planner.cover_image_url ? (
              <img
                src={planner.cover_image_url}
                alt={planner.business_name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[12rem] font-bold text-muted-foreground/20">
                {initial}
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/30 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-background/40 via-transparent to-transparent" />
            <div className="absolute right-5 top-5 flex flex-wrap items-center gap-2">
              {planner.is_featured && (
                <span className="inline-flex items-center gap-1 rounded-full bg-primary/95 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-primary-foreground shadow-lg backdrop-blur">
                  <Award className="h-3 w-3" /> {t("home.categories.featured_badge")}
                </span>
              )}
              {planner.verification_status === "approved" && (
                <span className="inline-flex items-center gap-1 rounded-full bg-background/95 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-foreground shadow-lg backdrop-blur">
                  <ShieldCheck className="h-3 w-3 text-emerald-600" /> {t("event_planners.verified")}
                </span>
              )}
            </div>
          </div>

          {/* Identity card */}
          <div className="relative z-10 -mt-24 px-4 sm:-mt-20 sm:px-8">
            <div className="rounded-3xl border border-border/60 bg-card/95 p-6 shadow-2xl backdrop-blur-md sm:p-8">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                <div className="flex items-end gap-5">
                  <div className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border-4 border-card bg-gradient-to-br from-primary/30 via-primary/10 to-accent shadow-lg sm:h-28 sm:w-28">
                    {planner.cover_image_url ? (
                      <img src={planner.cover_image_url} alt="" className="h-full w-full rounded-xl object-cover" />
                    ) : (
                      <span className="text-4xl font-bold text-primary">{initial}</span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-primary">
                      {t("event_planners.singular")}
                    </p>
                    <h1 className="mt-1.5 truncate text-3xl font-bold tracking-tight sm:text-4xl">
                      {planner.business_name}
                    </h1>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                        <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                        {rating.toFixed(1)}
                        <span className="font-normal text-muted-foreground">({planner.total_reviews ?? 0})</span>
                      </span>
                      {location && (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5" /> {location}
                        </span>
                      )}
                      {minPrice != null && (
                        <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                          <Briefcase className="h-3.5 w-3.5 text-primary" />
                          {t("event_planner_detail.from_price", { price: minPrice.toLocaleString() })}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    aria-label={t("event_planner_detail.save")}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-input bg-background transition-colors hover:bg-accent hover:text-rose-600"
                  >
                    <Heart className="h-4 w-4" />
                  </button>
                  <button
                    aria-label={t("event_planner_detail.share")}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-input bg-background transition-colors hover:bg-accent"
                  >
                    <Share2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => compare.toggle(planner.id)}
                    aria-label={compare.has(planner.id) ? t("event_planner_detail.remove_compare") : t("event_planner_detail.add_compare")}
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-full border transition-colors ${
                      compare.has(planner.id)
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-input bg-background hover:bg-accent"
                    }`}
                  >
                    <GitCompareArrows className="h-4 w-4" />
                  </button>
                  <Link
                    to="/messages"
                    search={{ vendorId: planner.id }}
                    className="inline-flex h-11 items-center gap-2 rounded-full border border-input bg-background px-5 text-sm font-semibold transition-colors hover:bg-accent"
                  >
                    <MessageCircle className="h-4 w-4" /> {t("event_planner_detail.message")}
                  </Link>
                  <Link
                    to="/bookings/new"
                    search={{ vendorId: planner.id }}
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-md transition-all hover:bg-primary/90 hover:shadow-lg"
                  >
                    <CalendarCheck className="h-4 w-4" /> {t("event_planner_detail.book_now")}
                  </Link>
                </div>
              </div>

              {/* Stats strip */}
              <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border/60 bg-border/60 sm:grid-cols-4">
                <Stat label={t("event_planner_detail.rating")} value={rating.toFixed(1)} sub={t("event_planner_detail.reviews_count", { count: planner.total_reviews ?? 0 })} />
                <Stat label={t("event_planner_detail.services")} value={String(services?.length ?? 0)} sub={minPrice != null ? t("event_planner_detail.from_price", { price: minPrice.toLocaleString() }) : "—"} />
                <Stat label={t("event_planner_detail.portfolio")} value={String(portfolio?.length ?? 0)} sub={t("event_planner_detail.photos")} />
                <Stat label={t("event_planner_detail.open_dates")} value={String(available.length)} sub={t("event_planner_detail.available")} />
              </div>
            </div>
          </div>
        </section>

        {/* Sticky nav */}
        <nav className="sticky top-16 z-20 -mx-4 overflow-x-auto border-y border-border/60 bg-background/85 backdrop-blur-md sm:mx-0 sm:rounded-full sm:border">
          <ul className="flex min-w-max items-center gap-1 px-3 py-2 sm:justify-center">
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="inline-flex items-center rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Main grid */}
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-8 lg:col-span-2">
            {/* About */}
            <Section id="about" title={t("event_planner_detail.about")}>
              {planner.description ? (
                <div className="relative">
                  <Quote className="absolute -left-1 -top-2 h-8 w-8 text-primary/15" />
                  <p className="relative whitespace-pre-wrap pl-8 text-[15px] leading-relaxed text-foreground/85">
                    {planner.description}
                  </p>
                </div>
              ) : (
                <EmptyHint message={t("event_planner_detail.no_description")} />
              )}
            </Section>

            {/* Packages */}
            {packages && packages.length > 0 && (
              <Section id="packages" title={t("package_booking.packages_title")}>
                <div className="grid gap-3 sm:grid-cols-3">
                  {packages.map((p, idx) => {
                    const features = Array.isArray(p.features) ? (p.features as string[]) : [];
                    const isFeatured = idx === 1 && packages.length >= 2;
                    return (
                      <div
                        key={p.id}
                        className={`relative rounded-2xl border p-5 ${
                          isFeatured ? "border-primary bg-primary/5 shadow-md" : "border-border/60 bg-background"
                        }`}
                      >
                        {isFeatured && (
                          <span className="absolute -top-2 left-4 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary-foreground">
                            {t("package_booking.popular")}
                          </span>
                        )}
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{p.tier}</p>
                        <p className="mt-1 text-base font-bold">{p.name}</p>
                        <p className="mt-2 text-2xl font-bold text-primary">
                          {p.currency} {Number(p.price).toLocaleString()}
                        </p>
                        {p.description && <p className="mt-1 text-xs text-muted-foreground">{p.description}</p>}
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
                          search={{ vendorId: planner.id, packageId: p.id }}
                          className={`mt-4 inline-flex h-9 w-full items-center justify-center rounded-lg text-xs font-semibold ${
                            isFeatured ? "bg-primary text-primary-foreground" : "border border-input hover:bg-accent"
                          }`}
                        >
                          {t("package_booking.choose_plan")}
                        </Link>
                      </div>
                    );
                  })}
                </div>
              </Section>
            )}

            {/* Services */}
            <Section id="services" title={t("event_planner_detail.services")}>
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
                        <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">{s.description}</p>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyHint message={t("event_planner_detail.no_services")} />
              )}
            </Section>

            {/* Portfolio */}
            <Section id="portfolio" title={t("event_planner_detail.portfolio")}>
              {portfolio && portfolio.length > 0 ? (
                <>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {portfolio.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setLightbox(item.image_url)}
                        className="group relative aspect-square overflow-hidden rounded-2xl border border-border/60 bg-muted transition-all hover:scale-[1.02] hover:border-primary/50 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        <img
                          src={item.image_url}
                          alt={item.caption ?? ""}
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                      </button>
                    ))}
                  </div>
                  {lightbox && (
                    <div
                      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
                      onClick={() => setLightbox(null)}
                    >
                      <img
                        src={lightbox}
                        alt=""
                        className="max-h-[90vh] max-w-full rounded-2xl object-contain shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>
                  )}
                </>
              ) : (
                <EmptyHint message={t("event_planner_detail.no_portfolio")} />
              )}
            </Section>

            {/* Reviews */}
            <Section id="reviews" title={t("event_planner_detail.reviews")}>
              {reviews && reviews.length > 0 ? (
                <div className="space-y-4">
                  {reviews.map((r) => (
                    <div key={r.id} className="rounded-2xl border border-border/60 bg-muted/30 p-5">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-1">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`h-3.5 w-3.5 ${i < r.rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"}`}
                            />
                          ))}
                        </div>
                        <time className="text-xs text-muted-foreground">
                          {new Date(r.created_at).toLocaleDateString()}
                        </time>
                      </div>
                      {r.comment && (
                        <p className="mt-3 text-sm leading-relaxed text-foreground/85">{r.comment}</p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyHint message={t("event_planner_detail.no_reviews")} />
              )}
            </Section>
          </div>

          {/* Sidebar */}
          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-3xl border border-border/60 bg-card p-6 shadow-sm">
              <p className="text-sm font-bold text-foreground">{t("event_planner_detail.book_this")}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {t("event_planner_detail.book_desc", { name: planner.business_name })}
              </p>
              <Link
                to="/bookings/new"
                search={{ vendorId: planner.id }}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-3 text-sm font-semibold text-primary-foreground shadow-md transition-all hover:bg-primary/90 hover:shadow-lg"
              >
                <CalendarCheck className="h-4 w-4" /> {t("event_planner_detail.request_booking")}
              </Link>
              <Link
                to="/messages"
                search={{ vendorId: planner.id }}
                className="mt-2.5 inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-input bg-background py-3 text-sm font-semibold transition-colors hover:bg-accent"
              >
                <MessageCircle className="h-4 w-4" /> {t("event_planner_detail.send_message")}
              </Link>
            </div>

            {available.length > 0 && (
              <div className="rounded-3xl border border-border/60 bg-card p-6 shadow-sm">
                <p className="text-sm font-bold text-foreground">{t("event_planner_detail.available_dates")}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {available.slice(0, 12).map((a) => (
                    <span key={a.id} className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" />
                      {new Date(a.date).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                    </span>
                  ))}
                  {available.length > 12 && (
                    <span className="text-xs text-muted-foreground">{t("event_planner_detail.more_dates", { count: available.length - 12 })}</span>
                  )}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </AppShell>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 space-y-4">
      <h2 className="text-xl font-bold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-0.5 bg-card p-4 text-center">
      <p className="text-2xl font-bold tracking-tight">{value}</p>
      <p className="text-xs font-semibold text-foreground">{label}</p>
      <p className="text-[10px] text-muted-foreground">{sub}</p>
    </div>
  );
}

function EmptyHint({ message }: { message: string }) {
  return <p className="text-sm text-muted-foreground">{message}</p>;
}
