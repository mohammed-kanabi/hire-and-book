import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { useMemo } from "react";
import { Search, Sparkles, X } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { EmptyState } from "@/components/common/EmptyState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Pagination } from "@/components/common/Pagination";
import { VendorBentoCard, type BentoSize } from "@/components/vendors/VendorBentoCard";
import { useVendorList } from "@/services/queries/useVendors";
import { useCategories } from "@/services/queries/useCategories";
import type { VendorFilters, VendorSort, BusinessType } from "@/@types/vendor.types";
import { BUSINESS_TYPES } from "@/utils/validators";
import { cn } from "@/lib/utils";

type Search = {
  q?: string;
  cat?: string;
  city?: string;
  rating?: number;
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
    activeCategory !== "all";

  return (
    <AppShell>
      <div className="space-y-10">
        {/* Editorial Hero */}
        <section className="relative overflow-hidden rounded-[2rem] border border-border/50 bg-gradient-brand-soft px-6 py-12 sm:px-12 sm:py-16">
          {/* Aurora blobs */}
          <div
            aria-hidden
            className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full bg-primary/25 blur-[100px]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-secondary/25 blur-[100px]"
          />

          <div className="relative max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-white/70 px-3 py-1 text-xs font-medium text-primary backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" />
              {t("card.verified")}
            </span>
            <h1
              className="mt-5 text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl md:text-7xl"
              style={{ fontFamily: "var(--font-editorial)" }}
            >
              {t("page_title")}
            </h1>
            <p className="mt-4 max-w-xl text-base text-muted-foreground sm:text-lg">
              {t("page_subtitle")}
            </p>

            {/* Search */}
            <div className="mt-7 flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="search"
                  value={filters.query ?? ""}
                  onChange={(e) => update({ q: e.target.value, page: 1 })}
                  placeholder={t("filters.search_placeholder")}
                  className="h-13 sm:h-14 w-full rounded-full border border-border bg-white/85 pl-12 pr-4 text-sm shadow-card backdrop-blur transition focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15"
                />
              </div>
              <div className="relative sm:w-60">
                <input
                  type="text"
                  value={filters.city ?? ""}
                  onChange={(e) => update({ city: e.target.value, page: 1 })}
                  placeholder={t("filters.city_placeholder")}
                  className="h-13 sm:h-14 w-full rounded-full border border-border bg-white/85 px-5 text-sm shadow-card backdrop-blur transition focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15"
                />
              </div>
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

        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-sm">
            <span
              className="text-2xl font-semibold tracking-tight"
              style={{ fontFamily: "var(--font-editorial)" }}
            >
              {data ? data.total : "—"}
            </span>
            <span className="text-muted-foreground">
              {data ? t("list.results", { count: data.total }) : "—"}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground transition hover:border-destructive/40 hover:text-destructive"
              >
                <X className="h-3 w-3" />
                {t("filters.reset")}
              </button>
            )}
          </div>
          <div className="flex items-center gap-2 text-sm">
            <select
              value={filters.sort ?? "rating"}
              onChange={(e) =>
                update({ sort: e.target.value as VendorSort, page: 1 })
              }
              className="h-10 rounded-full border border-border bg-card/70 px-4 text-sm backdrop-blur focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="rating">{t("filters.sort_rating")}</option>
              <option value="newest">{t("filters.sort_newest")}</option>
              <option value="name">{t("filters.sort_name")}</option>
            </select>
            <select
              value={String(filters.minRating ?? 0)}
              onChange={(e) =>
                update({ rating: Number(e.target.value) || undefined, page: 1 })
              }
              className="h-10 rounded-full border border-border bg-card/70 px-4 text-sm backdrop-blur focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="0">{t("filters.any_rating")}</option>
              <option value="3">3+ ★</option>
              <option value="4">4+ ★</option>
              <option value="4.5">4.5+ ★</option>
            </select>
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
            <div className="grid auto-rows-[160px] grid-cols-2 gap-3 sm:auto-rows-[200px] sm:grid-cols-4 sm:gap-4 lg:auto-rows-[220px]">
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
