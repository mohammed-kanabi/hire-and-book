import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { useMemo } from "react";
import { ChevronDown, Search as SearchIcon, SlidersHorizontal, MapPin } from "lucide-react";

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
      { title: "Discover Wedding Vendors — Silav Weddings" },
      {
        name: "description",
        content:
          "Curated wedding photographers, venues, caterers, and decor across Kurdistan and Iraq.",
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

  const update = (patch: Partial<VendorFilters>) =>
    navigate({
      search: (prev: Search) => ({
        ...prev,
        q: patch.query ?? prev.q,
        cat: (patch.category as string | undefined) ?? prev.cat,
        city: patch.city ?? prev.city,
        rating: patch.minRating ?? prev.rating,
        sort: patch.sort ?? prev.sort,
        page: patch.page ?? prev.page,
      }),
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

  return (
    <AppShell>
      <div className="-mx-4 -mt-4 bg-slate-50 pb-12 sm:-mx-6 sm:-mt-6 lg:-mx-8">
        {/* Hero */}
        <section className="rounded-b-[48px] bg-white px-6 pb-10 pt-12 shadow-sm sm:px-10 sm:pt-16">
          <header className="mx-auto mb-8 max-w-3xl">
            <h1
              style={{ fontFamily: "'Playfair Display', serif" }}
              className="text-4xl font-bold leading-tight text-slate-900 sm:text-5xl"
            >
              Discover your
              <br />
              <span className="italic text-amber-700">dream vendors</span>
            </h1>
            <p className="mt-3 text-sm text-slate-500 sm:text-base">
              {t("page_subtitle")}
            </p>
          </header>

          <div className="mx-auto max-w-3xl space-y-4">
            <div className="group relative">
              <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={filters.query ?? ""}
                onChange={(e) => update({ query: e.target.value, page: 1 })}
                placeholder={t("filters.search_placeholder")}
                className="w-full rounded-2xl border border-slate-100 bg-slate-50 py-4 pl-12 pr-4 text-sm shadow-inner transition-all focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 group-hover:bg-white"
              />
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 transition-colors hover:bg-white">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-50">
                <MapPin className="h-4 w-4 text-amber-600" />
              </div>
              <input
                type="text"
                value={filters.city ?? ""}
                onChange={(e) => update({ city: e.target.value, page: 1 })}
                placeholder={t("filters.city_placeholder")}
                className="flex-1 bg-transparent text-sm font-semibold text-slate-700 placeholder:font-normal placeholder:text-slate-400 focus:outline-none"
              />
              <ChevronDown className="h-4 w-4 text-slate-400" />
            </div>
          </div>
        </section>

        {/* Category chips */}
        <div className="flex gap-2 overflow-x-auto px-6 py-8 sm:px-10 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {categoryChips.map((chip) => {
            const active = activeCategory === chip.value;
            return (
              <button
                key={chip.value}
                type="button"
                onClick={() =>
                  update({
                    category: chip.value as VendorFilters["category"],
                    page: 1,
                  })
                }
                className={cn(
                  "whitespace-nowrap rounded-full px-6 py-2.5 text-xs font-bold tracking-wide transition-all",
                  active
                    ? "bg-slate-900 text-white shadow-md"
                    : "border border-slate-100 bg-white text-slate-500 hover:border-amber-200 hover:text-slate-900",
                )}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        {/* Listings header */}
        <div className="mb-6 flex items-center justify-between px-6 sm:px-10">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
              {t("card.verified")} providers
            </p>
            <p className="text-xs font-medium text-slate-500">
              {data
                ? t("list.results", { count: data.total })
                : t("list.empty_title")}
              {filters.city ? ` in ${filters.city}` : ""}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <select
                value={filters.sort ?? "rating"}
                onChange={(e) =>
                  update({ sort: e.target.value as VendorSort, page: 1 })
                }
                className="appearance-none rounded-xl border border-slate-100 bg-white py-2 pl-3 pr-8 text-xs font-bold text-slate-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              >
                <option value="rating">{t("filters.sort_rating")}</option>
                <option value="newest">{t("filters.sort_newest")}</option>
                <option value="name">{t("filters.sort_name")}</option>
              </select>
              <SlidersHorizontal className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-amber-600" />
            </div>
            <div className="relative">
              <select
                value={String(filters.minRating ?? 0)}
                onChange={(e) =>
                  update({ minRating: Number(e.target.value) || 0, page: 1 })
                }
                className="appearance-none rounded-xl border border-slate-100 bg-white py-2 pl-3 pr-8 text-xs font-bold text-slate-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              >
                <option value="0">{t("filters.any_rating")}</option>
                <option value="3">3+ ★</option>
                <option value="4">4+ ★</option>
                <option value="4.5">4.5+ ★</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            </div>
          </div>
        </div>

        {/* Listings */}
        <div className="px-6 sm:px-10">
          {isLoading ? (
            <div className="flex justify-center py-20">
              <LoadingSpinner />
            </div>
          ) : isError ? (
            <EmptyState
              title="Could not load vendors"
              description={
                error instanceof Error ? error.message : "Try again later."
              }
            />
          ) : !data || data.data.length === 0 ? (
            <div className="rounded-[40px] border border-slate-100 bg-white p-10 text-center">
              <EmptyState
                title={t("list.empty_title")}
                description={t("list.empty_description")}
              />
              <button
                type="button"
                onClick={reset}
                className="mt-4 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold uppercase tracking-wide text-white"
              >
                {t("filters.reset")}
              </button>
            </div>
          ) : (
            <>
              <div className="space-y-8 md:grid md:grid-cols-2 md:gap-8 md:space-y-0 xl:grid-cols-3">
                {data.data.map((v, idx) => (
                  <VendorCard
                    key={v.id}
                    vendor={v}
                    featured={idx === 0 && filters.page === 1}
                  />
                ))}
              </div>
              <div className="mt-10">
                <Pagination
                  page={data.page}
                  totalPages={totalPages}
                  onPageChange={(p) => update({ page: p })}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </AppShell>
  );
}
