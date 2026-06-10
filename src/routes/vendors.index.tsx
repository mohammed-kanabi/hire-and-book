import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { useMemo } from "react";
import { Search, X, MapPin, ChevronDown } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { EmptyState } from "@/components/common/EmptyState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Pagination } from "@/components/common/Pagination";
import { VendorBentoCard, type BentoSize } from "@/components/vendors/VendorBentoCard";
import { VendorFiltersSheet } from "@/components/vendors/VendorFiltersSheet";
import { useVendorList } from "@/features/vendors";
import { useCategories } from "@/features/categories";
import type { VendorFilters, VendorSort, BusinessType } from "@/@types/vendor.types";
import { BUSINESS_TYPES } from "@/utils/validators";
import { cn } from "@/lib/utils";

type Search = {
  q?: string;
  cat?: string;
  city?: string;
  rating?: number;
  minPrice?: number;
  maxPrice?: number;
  featured?: 1;
  reviewed?: 1;
  sort?: VendorSort;
  page?: number;
};

export const Route = createFileRoute("/vendors/")({
  head: () => ({
    meta: [
      { title: "Find Wedding Vendors — Silav Weddings" },
      {
        name: "description",
        content:
          "Discover verified wedding photographers, venues, caterers and more across Kurdistan and Iraq.",
      },
    ],
  }),
  validateSearch: (s: Record<string, unknown>): Search => ({
    q: typeof s.q === "string" ? s.q : undefined,
    cat: typeof s.cat === "string" ? s.cat : undefined,
    city: typeof s.city === "string" ? s.city : undefined,
    rating: s.rating != null ? Number(s.rating) || 0 : undefined,
    minPrice: s.minPrice != null ? Number(s.minPrice) || undefined : undefined,
    maxPrice: s.maxPrice != null ? Number(s.maxPrice) || undefined : undefined,
    featured: s.featured ? 1 : undefined,
    reviewed: s.reviewed ? 1 : undefined,
    sort:
      s.sort === "rating" || s.sort === "newest" || s.sort === "name"
        ? s.sort
        : undefined,
    page: s.page != null ? Math.max(1, Number(s.page) || 1) : undefined,
  }),
  component: VendorsPage,
});

// Mobile-first bento pattern, 2-col grid.
// Pattern repeats every 8 items: hero(2x2), regular, regular, wide(2x1), tall(1x2), regular, regular, regular
const BENTO_PATTERN: BentoSize[] = [
  "hero",
  "regular",
  "regular",
  "wide",
  "tall",
  "regular",
  "regular",
  "regular",
];

function VendorsPage() {
  const { t } = useTranslation("vendors");
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const { data: categories } = useCategories();

  const filters: VendorFilters = useMemo(
    () => ({
      query: search.q,
      category:
        search.cat && (BUSINESS_TYPES as readonly string[]).includes(search.cat)
          ? (search.cat as VendorFilters["category"])
          : "all",
      city: search.city,
      minRating: search.rating,
      minPrice: search.minPrice,
      maxPrice: search.maxPrice,
      featuredOnly: search.featured === 1,
      hasReviews: search.reviewed === 1,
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
        if (!next.cat || next.cat === "all") delete next.cat;
        if (!next.city) delete next.city;
        if (!next.rating) delete next.rating;
        if (!next.minPrice) delete next.minPrice;
        if (!next.maxPrice) delete next.maxPrice;
        if (!next.featured) delete next.featured;
        if (!next.reviewed) delete next.reviewed;
        if (!next.sort || next.sort === "rating") delete next.sort;
        if (!next.page || next.page === 1) delete next.page;
        return next;
      },
      replace: true,
    });

  const reset = () => navigate({ search: {}, replace: true });

  const categoryChips: { value: BusinessType | "all"; label: string }[] = [
    { value: "all", label: t("filters.all_categories") },
    ...(categories?.map((c) => ({
      value: c.slug as BusinessType,
      label: c.name,
    })) ??
      BUSINESS_TYPES.map((b) => ({
        value: b as BusinessType,
        label: t(`business_types.${b}`),
      }))),
  ];

  const activeCategory = filters.category ?? "all";
  const hasActiveFilters =
    !!filters.query ||
    !!filters.city ||
    (filters.minRating ?? 0) > 0 ||
    !!filters.minPrice ||
    !!filters.maxPrice ||
    !!filters.featuredOnly ||
    !!filters.hasReviews ||
    activeCategory !== "all";

  return (
    <AppShell>
      <div className="space-y-8 sm:space-y-10">
        {/* Editorial hero — underline search */}
        <section className="relative overflow-hidden rounded-[40px] border border-border/40 bg-card p-8 shadow-[0_32px_64px_-16px_rgba(17,24,39,0.10)] sm:p-10">
          {/* Aurora corner blooms */}
          <div
            aria-hidden
            className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-secondary/25 blur-[60px]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-12 -left-12 h-48 w-48 rounded-full bg-primary/20 blur-[60px]"
          />

          {/* Identity */}
          <div className="relative space-y-4">
            <span className="inline-block rounded-full bg-muted px-3 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground">
              {t("card.verified")} · Collective
            </span>
            <h1
              className="text-[38px] italic leading-[0.9] tracking-tight text-foreground sm:text-5xl md:text-6xl lg:text-[64px]"
              style={{ fontFamily: "var(--font-editorial)" }}
            >
              {t("page_title")}
            </h1>
            <p className="max-w-[260px] text-base leading-snug text-muted-foreground sm:text-lg">
              {t("page_subtitle")}
            </p>
          </div>

          {/* Search — underline style */}
          <div className="relative mt-10 space-y-3">
            <div className="group relative">
              <input
                type="search"
                value={filters.query ?? ""}
                onChange={(e) => update({ q: e.target.value, page: 1 })}
                placeholder={t("filters.search_placeholder")}
                aria-label={t("filters.search_placeholder")}
                className="h-14 w-full border-b-2 border-border bg-transparent pe-10 ps-0 text-lg text-foreground placeholder:text-muted-foreground/50 transition-colors focus:border-foreground focus:outline-none"
              />
              <Search className="pointer-events-none absolute bottom-4 end-0 h-5 w-5 text-muted-foreground" />
            </div>
            <div className="group relative">
              <input
                type="text"
                value={filters.city ?? ""}
                onChange={(e) => update({ city: e.target.value, page: 1 })}
                placeholder={t("filters.city_placeholder")}
                aria-label={t("filters.city_placeholder")}
                className="h-14 w-full border-b-2 border-border bg-transparent pe-10 ps-0 text-lg text-foreground placeholder:text-muted-foreground/50 transition-colors focus:border-foreground focus:outline-none"
              />
              <MapPin className="pointer-events-none absolute bottom-4 end-0 h-5 w-5 text-muted-foreground" />
            </div>
          </div>
        </section>

        {/* Category chips */}
        <div className="-mx-2 flex gap-2 overflow-x-auto px-2 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {categoryChips.map((chip) => {
            const active = activeCategory === chip.value;
            return (
              <button
                key={chip.value}
                type="button"
                onClick={() =>
                  update({
                    cat: chip.value === "all" ? undefined : (chip.value as string),
                    page: 1,
                  })
                }
                className={cn(
                  "shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition",
                  active
                    ? "border-transparent bg-foreground text-background shadow-md"
                    : "border-border bg-card/70 text-foreground backdrop-blur hover:border-primary/40 hover:bg-primary/5",
                )}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        {/* Toolbar — count + advanced filters */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-baseline gap-2">
            <span
              className="text-4xl leading-none tracking-tight text-foreground sm:text-5xl"
              style={{ fontFamily: "var(--font-editorial)" }}
            >
              {data ? data.total : "—"}
            </span>
            <span className="text-sm text-muted-foreground">
              {data ? t("list.results", { count: data.total }) : "—"}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={reset}
                className="ms-2 inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground transition hover:border-destructive/40 hover:text-destructive"
              >
                <X className="h-3 w-3" />
                {t("filters.reset")}
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            {/* Quick sort pill */}
            <div className="relative inline-flex items-center rounded-full border border-primary/40 bg-card pe-3 ps-4 ring-2 ring-primary/15">
              <select
                value={filters.sort ?? "rating"}
                onChange={(e) =>
                  update({ sort: e.target.value as VendorSort, page: 1 })
                }
                aria-label={t("filters.sort")}
                className="h-11 cursor-pointer appearance-none bg-transparent pe-6 text-sm font-medium text-foreground focus:outline-none"
              >
                <option value="rating">{t("filters.sort_rating")}</option>
                <option value="newest">{t("filters.sort_newest")}</option>
                <option value="name">{t("filters.sort_name")}</option>
              </select>
              <ChevronDown className="pointer-events-none absolute end-3 h-4 w-4 text-foreground/70" />
            </div>

            {/* Detailed filters sheet */}
            <VendorFiltersSheet
              value={{
                q: filters.query,
                cat: activeCategory === "all" ? undefined : activeCategory,
                city: filters.city,
                rating: filters.minRating,
                minPrice: filters.minPrice,
                maxPrice: filters.maxPrice,
                featuredOnly: filters.featuredOnly,
                hasReviews: filters.hasReviews,
                sort: filters.sort,
              }}
              categories={categoryChips}
              activeCount={
                (filters.query ? 1 : 0) +
                (filters.city ? 1 : 0) +
                ((filters.minRating ?? 0) > 0 ? 1 : 0) +
                (filters.minPrice || filters.maxPrice ? 1 : 0) +
                (filters.featuredOnly ? 1 : 0) +
                (filters.hasReviews ? 1 : 0) +
                (activeCategory !== "all" ? 1 : 0)
              }
              onApply={(next) =>
                update({
                  q: next.q || undefined,
                  cat: next.cat || undefined,
                  city: next.city || undefined,
                  rating: next.rating || undefined,
                  minPrice: next.minPrice || undefined,
                  maxPrice: next.maxPrice || undefined,
                  featured: next.featuredOnly ? 1 : undefined,
                  reviewed: next.hasReviews ? 1 : undefined,
                  sort: next.sort,
                  page: 1,
                })
              }
              onReset={reset}
            />
          </div>
        </div>

        {/* Results — Bento Grid */}
        {isLoading ? (
          <div className="flex justify-center py-20">
            <LoadingSpinner />
          </div>
        ) : isError ? (
          <EmptyState
            title="Could not load vendors"
            description={error instanceof Error ? error.message : "Try again later."}
          />
        ) : !data || data.data.length === 0 ? (
          <EmptyState
            title={hasActiveFilters ? t("list.empty_title") : "No vendors yet"}
            description={
              hasActiveFilters
                ? t("list.empty_description")
                : "No approved vendors have been added yet. Add some from the admin panel to populate this page."
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-2 auto-rows-[160px] gap-3 sm:auto-rows-[200px] sm:gap-4 lg:auto-rows-[240px] lg:gap-5">
              {data.data.map((v, i) => (
                <VendorBentoCard
                  key={v.id}
                  vendor={v}
                  size={BENTO_PATTERN[i % BENTO_PATTERN.length]}
                />
              ))}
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
