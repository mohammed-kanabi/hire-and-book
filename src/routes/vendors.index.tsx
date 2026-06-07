import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { useMemo } from "react";
import { Search, SlidersHorizontal, Sparkles, X } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { EmptyState } from "@/components/common/EmptyState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Pagination } from "@/components/common/Pagination";
import { VendorCard } from "@/components/vendors/VendorCard";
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
      <div className="space-y-8">
        {/* Hero */}
        <section className="relative overflow-hidden rounded-3xl border border-border/60 bg-gradient-to-br from-primary/10 via-background to-accent/10 px-6 py-10 sm:px-10 sm:py-14">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-primary/20 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-accent/20 blur-3xl"
          />
          <div className="relative max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              {t("card.verified")}
            </span>
            <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
              {t("page_title")}
            </h1>
            <p className="mt-3 text-base text-muted-foreground sm:text-lg">
              {t("page_subtitle")}
            </p>

            {/* Search */}
            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="search"
                  value={filters.query ?? ""}
                  onChange={(e) => update({ q: e.target.value, page: 1 })}
                  placeholder={t("filters.search_placeholder")}
                  className="h-12 w-full rounded-full border border-border bg-background/80 pl-11 pr-4 text-sm shadow-sm backdrop-blur transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div className="relative sm:w-56">
                <input
                  type="text"
                  value={filters.city ?? ""}
                  onChange={(e) => update({ city: e.target.value, page: 1 })}
                  placeholder={t("filters.city_placeholder")}
                  className="h-12 w-full rounded-full border border-border bg-background/80 px-4 text-sm shadow-sm backdrop-blur transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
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
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "border-border bg-card text-foreground hover:border-primary/40 hover:bg-primary/5",
                )}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/60 bg-card/50 px-4 py-3 backdrop-blur">
          <div className="flex items-center gap-3 text-sm">
            <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium">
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
            <label className="text-xs text-muted-foreground">
              {t("filters.sort")}
            </label>
            <select
              value={filters.sort ?? "rating"}
              onChange={(e) =>
                update({ sort: e.target.value as VendorSort, page: 1 })
              }
              className="h-9 rounded-full border border-border bg-background px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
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
              className="h-9 rounded-full border border-border bg-background px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="0">{t("filters.any_rating")}</option>
              <option value="3">3+ ★</option>
              <option value="4">4+ ★</option>
              <option value="4.5">4.5+ ★</option>
            </select>
          </div>
        </div>

        {/* Results */}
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
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {data.data.map((v) => (
                <VendorCard key={v.id} vendor={v} />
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
