import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo } from "react";
import { Search, MapPin, ChevronDown, Award, ShieldCheck, Star, X } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { EmptyState } from "@/components/common/EmptyState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Pagination } from "@/components/common/Pagination";
import { useVendorList } from "@/features/vendors";
import type { VendorSort, VendorFilters } from "@/@types/vendor.types";
import { useTranslate } from "@/hooks/useTranslate";
import { cn } from "@/lib/utils";

type Search = {
  q?: string;
  city?: string;
  rating?: number;
  sort?: VendorSort;
  page?: number;
};

export const Route = createFileRoute("/event-planners/")({
  head: () => ({
    meta: [
      { title: "Event Planners — Silav Weddings" },
      {
        name: "description",
        content:
          "Find trusted event planners and wedding coordinators to bring your dream celebration to life.",
      },
    ],
  }),
  validateSearch: (s: Record<string, unknown>): Search => ({
    q: typeof s.q === "string" ? s.q : undefined,
    city: typeof s.city === "string" ? s.city : undefined,
    rating: s.rating != null ? Number(s.rating) || 0 : undefined,
    sort:
      s.sort === "rating" || s.sort === "newest" || s.sort === "name"
        ? s.sort
        : undefined,
    page: s.page != null ? Math.max(1, Number(s.page) || 1) : undefined,
  }),
  component: EventPlannersPage,
});

const BENTO_PATTERN: ("hero" | "regular" | "wide" | "tall")[] = [
  "hero", "regular", "regular", "wide", "tall", "regular", "regular", "regular",
];

function EventPlannersPage() {
  const { t } = useTranslate("common");
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });

  const filters: VendorFilters = useMemo(
    () => ({
      query: search.q,
      category: "other",
      city: search.city,
      minRating: search.rating,
      featuredOnly: false,
      hasReviews: false,
      sort: search.sort ?? "rating",
      page: search.page ?? 1,
      pageSize: 12,
    }),
    [search],
  );

  const { data, isLoading, isError, error } = useVendorList(filters);
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  const update = (patch: Partial<Search>) =>
    navigate({
      search: (prev: Search) => {
        const next: Search = { ...prev, ...patch };
        if (!next.q) delete next.q;
        if (!next.city) delete next.city;
        if (!next.rating) delete next.rating;
        if (!next.sort || next.sort === "rating") delete next.sort;
        if (!next.page || next.page === 1) delete next.page;
        return next;
      },
      replace: true,
    });

  const reset = () => navigate({ search: {}, replace: true });

  const hasActiveFilters = !!filters.query || !!filters.city || (filters.minRating ?? 0) > 0;

  return (
    <AppShell>
      <div className="space-y-8 sm:space-y-10">
        {/* Hero */}
        <section className="relative overflow-hidden rounded-[40px] border border-border/40 bg-card p-8 shadow-[0_32px_64px_-16px_rgba(17,24,39,0.10)] sm:p-10">
          <div aria-hidden className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-secondary/25 blur-[60px]" />
          <div aria-hidden className="pointer-events-none absolute -bottom-12 -left-12 h-48 w-48 rounded-full bg-primary/20 blur-[60px]" />
          <div className="relative space-y-4">
            <span className="inline-block rounded-full bg-muted px-3 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground">
              {t("event_planners.eyebrow")}
            </span>
            <h1
              className="text-[38px] italic leading-[0.9] tracking-tight text-foreground sm:text-5xl md:text-6xl lg:text-[64px]"
              style={{ fontFamily: "var(--font-editorial)" }}
            >
              {t("event_planners.title")}
            </h1>
            <p className="max-w-[280px] text-base leading-snug text-muted-foreground sm:text-lg">
              {t("event_planners.subtitle")}
            </p>
          </div>

          <div className="relative mt-10 space-y-3">
            <div className="group relative">
              <input
                type="search"
                value={filters.query ?? ""}
                onChange={(e) => update({ q: e.target.value, page: 1 })}
                placeholder={t("event_planners.search_placeholder")}
                aria-label={t("event_planners.search_placeholder")}
                className="h-14 w-full border-b-2 border-border bg-transparent pe-10 ps-0 text-lg text-foreground placeholder:text-muted-foreground/50 transition-colors focus:border-foreground focus:outline-none"
              />
              <Search className="pointer-events-none absolute bottom-4 end-0 h-5 w-5 text-muted-foreground" />
            </div>
            <div className="group relative">
              <input
                type="text"
                value={filters.city ?? ""}
                onChange={(e) => update({ city: e.target.value, page: 1 })}
                placeholder={t("event_planners.city_placeholder")}
                aria-label={t("event_planners.city_placeholder")}
                className="h-14 w-full border-b-2 border-border bg-transparent pe-10 ps-0 text-lg text-foreground placeholder:text-muted-foreground/50 transition-colors focus:border-foreground focus:outline-none"
              />
              <MapPin className="pointer-events-none absolute bottom-4 end-0 h-5 w-5 text-muted-foreground" />
            </div>
          </div>
        </section>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-baseline gap-2">
            <span
              className="text-4xl leading-none tracking-tight text-foreground sm:text-5xl"
              style={{ fontFamily: "var(--font-editorial)" }}
            >
              {data ? data.total : "—"}
            </span>
            <span className="text-sm text-muted-foreground">
              {data ? t("event_planners.found", { count: data.total }) : "—"}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={reset}
                className="ms-2 inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground transition hover:border-destructive/40 hover:text-destructive"
              >
                <X className="h-3 w-3" /> {t("clear")}
              </button>
            )}
          </div>
          <div className="relative inline-flex items-center rounded-full border border-primary/40 bg-card pe-3 ps-4 ring-2 ring-primary/15">
            <select
              value={filters.sort ?? "rating"}
              onChange={(e) => update({ sort: e.target.value as VendorSort, page: 1 })}
              className="h-11 cursor-pointer appearance-none bg-transparent pe-6 text-sm font-medium text-foreground focus:outline-none"
            >
              <option value="rating">{t("search_page.sort_rating")}</option>
              <option value="newest">{t("search_page.sort_newest")}</option>
              <option value="name">{t("search_page.sort_name")}</option>
            </select>
            <ChevronDown className="pointer-events-none absolute end-3 h-4 w-4 text-foreground/70" />
          </div>
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="flex justify-center py-20">
            <LoadingSpinner />
          </div>
        ) : isError ? (
          <EmptyState
            title={t("event_planners.load_failed")}
            description={error instanceof Error ? error.message : t("errors.generic")}
          />
        ) : !data || data.data.length === 0 ? (
          <EmptyState
            title={hasActiveFilters ? t("event_planners.empty_filtered_title") : t("event_planners.empty_title")}
            description={
              hasActiveFilters
                ? t("event_planners.empty_filtered_desc")
                : t("event_planners.empty_desc")
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-2 auto-rows-[160px] gap-3 sm:auto-rows-[200px] sm:gap-4 lg:auto-rows-[240px] lg:gap-5">
              {data.data.map((planner, i) => {
                const size = BENTO_PATTERN[i % BENTO_PATTERN.length];
                const rating = Number(planner.rating) || 0;
                const isLarge = size === "hero" || size === "wide" || size === "tall";
                return (
                  <Link
                    key={planner.id}
                    to="/event-planners/$plannerId"
                    params={{ plannerId: planner.id }}
                    className={cn(
                      "group relative isolate block overflow-hidden rounded-3xl border border-white/10 bg-card shadow-card transition-all duration-500 hover:-translate-y-0.5 hover:shadow-card-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                      size === "hero" && "col-span-2 row-span-2",
                      size === "wide" && "col-span-2",
                      size === "tall" && "row-span-2",
                    )}
                  >
                    {planner.cover_image_url ? (
                      <img
                        src={planner.cover_image_url}
                        alt={planner.business_name}
                        loading="lazy"
                        className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-110"
                      />
                    ) : (
                      <div className="absolute inset-0 -z-10 flex items-center justify-center bg-gradient-brand-soft text-6xl font-semibold text-primary/40">
                        {planner.business_name.charAt(0)}
                      </div>
                    )}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/5" />
                    <div className="absolute inset-x-3 top-3 flex flex-wrap items-start gap-1.5">
                      {planner.is_featured && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-secondary-foreground shadow-sm">
                          <Award className="h-2.5 w-2.5" /> {t("home.categories.featured_badge")}
                        </span>
                      )}
                      {planner.verification_status === "approved" && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-neutral-900 shadow-sm backdrop-blur">
                          <ShieldCheck className="h-2.5 w-2.5 text-emerald-600" /> {t("event_planners.verified")}
                        </span>
                      )}
                    </div>
                    <div className={cn("absolute inset-x-0 bottom-0 text-white", isLarge ? "p-5" : "p-3.5")}>
                      <p className="text-[9px] font-medium uppercase tracking-[0.18em] text-white/75">
                        {t("event_planners.singular")}
                      </p>
                      <h3
                        className={cn(
                          "mt-1 font-semibold leading-[1.1] drop-shadow",
                          size === "hero" ? "text-3xl" : isLarge ? "text-xl" : "text-base",
                        )}
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {planner.business_name}
                      </h3>
                      {size === "hero" && planner.description && (
                        <p className="mt-2 line-clamp-2 text-xs text-white/85">{planner.description}</p>
                      )}
                      <div className={cn("mt-2.5 flex items-center gap-2 text-[11px]", isLarge && "text-xs")}>
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 backdrop-blur-sm">
                          <Star className="h-3 w-3 fill-secondary text-secondary" />
                          <span className="font-semibold">{rating.toFixed(1)}</span>
                          {isLarge && <span className="text-white/70">({planner.total_reviews ?? 0})</span>}
                        </span>
                        {planner.city && (
                          <span className="inline-flex min-w-0 items-center gap-0.5 truncate text-white/80">
                            <MapPin className="h-3 w-3 shrink-0" />
                            <span className="truncate">{planner.city}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
            <Pagination
              page={data.page}
              totalPages={totalPages}
              onPageChange={(p) => update({ page: p })}
            />
          </>
        )}
      </div>
    </AppShell>
  );
}
