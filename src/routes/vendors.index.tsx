import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { useMemo } from "react";

import { AppShell } from "@/components/layout/AppShell";
import { EmptyState } from "@/components/common/EmptyState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Pagination } from "@/components/common/Pagination";
import { VendorCard } from "@/components/vendors/VendorCard";
import { VendorFiltersBar } from "@/components/vendors/VendorFilters";
import { useVendorList } from "@/services/queries/useVendors";
import type { VendorFilters, VendorSort } from "@/@types/vendor.types";
import { BUSINESS_TYPES } from "@/utils/validators";

type Search = {
  q?: string;
  cat?: string;
  city?: string;
  rating?: number;
  sort?: VendorSort;
  page?: number;
};

export const Route = createFileRoute("/vendors/")({
  head: () => ({ meta: [{ title: "Vendors — Silav Weddings" }] }),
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

  return (
    <AppShell>
      <div className="space-y-6">
        <header>
          <h1 className="text-3xl font-bold tracking-tight">{t("page_title")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("page_subtitle")}</p>
        </header>

        <VendorFiltersBar value={filters} onChange={update} onReset={reset} />

        {isLoading ? (
          <div className="flex justify-center py-16">
            <LoadingSpinner />
          </div>
        ) : isError ? (
          <EmptyState
            title="Could not load vendors"
            description={error instanceof Error ? error.message : "Try again later."}
          />
        ) : !data || data.data.length === 0 ? (
          <EmptyState
            title={t("list.empty_title")}
            description={t("list.empty_description")}
          />
        ) : (
          <>
            <p className="text-sm text-muted-foreground">
              {t("list.results", { count: data.total })}
            </p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
