import { useEffect, useMemo, useState, useCallback } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Search as SearchIcon, MapPin, Star, Loader2, SlidersHorizontal, X } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useCategories } from "@/features/categories";
import { BUSINESS_TYPES } from "@/utils/validators";
import { useTranslate } from "@/hooks/useTranslate";

type Search = {
  q?: string;
  category?: string;
  city?: string;
  minRating?: number;
  minPrice?: number;
  maxPrice?: number;
  featured?: boolean;
  hasReviews?: boolean;
  sort?: "rating" | "newest" | "name" | "price_asc" | "price_desc";
};

type VendorHit = {
  id: string;
  business_name: string;
  business_type: string;
  city: string | null;
  rating: number;
  total_reviews: number;
  cover_image_url: string | null;
  is_featured: boolean | null;
};

export const Route = createFileRoute("/search/")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    q: typeof s.q === "string" ? s.q : undefined,
    category: typeof s.category === "string" ? s.category : undefined,
    city: typeof s.city === "string" ? s.city : undefined,
    minRating: typeof s.minRating === "number" ? s.minRating : undefined,
    minPrice: typeof s.minPrice === "number" ? s.minPrice : undefined,
    maxPrice: typeof s.maxPrice === "number" ? s.maxPrice : undefined,
    featured: typeof s.featured === "boolean" ? s.featured : undefined,
    hasReviews: typeof s.hasReviews === "boolean" ? s.hasReviews : undefined,
    sort:
      s.sort === "newest" ||
      s.sort === "name" ||
      s.sort === "price_asc" ||
      s.sort === "price_desc" ||
      s.sort === "rating"
        ? s.sort
        : undefined,
  }),
  component: SearchPage,
});

function useDebounced<T>(value: T, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setV(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return v;
}

function SearchPage() {
  const { t } = useTranslate("common");
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const { data: categories } = useCategories();

  const [input, setInput] = useState(search.q ?? "");
  const term = useDebounced(input.trim(), 300);
  const [results, setResults] = useState<VendorHit[]>([]);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  // Applied values from URL
  const appliedCategory = search.category ?? "all";
  const appliedCity = search.city ?? "";
  const appliedMinRating = search.minRating ?? 0;
  const appliedMinPrice = search.minPrice ?? 0;
  const appliedMaxPrice = search.maxPrice ?? 0;
  const appliedFeatured = search.featured ?? false;
  const appliedHasReviews = search.hasReviews ?? false;
  const appliedSort = search.sort ?? "rating";

  // Local filter panel state (does not auto-sync to URL)
  const [localCategory, setLocalCategory] = useState(appliedCategory);
  const [localCity, setLocalCity] = useState(appliedCity);
  const [localMinRating, setLocalMinRating] = useState(appliedMinRating);
  const [localMinPrice, setLocalMinPrice] = useState(appliedMinPrice);
  const [localMaxPrice, setLocalMaxPrice] = useState(appliedMaxPrice);
  const [localFeatured, setLocalFeatured] = useState(appliedFeatured);
  const [localHasReviews, setLocalHasReviews] = useState(appliedHasReviews);
  const [localSort, setLocalSort] = useState<NonNullable<Search["sort"]>>(appliedSort);

  const patch = useCallback(
    (p: Partial<Search>) =>
      navigate({ search: (prev: Search) => ({ ...prev, ...p }), replace: true }),
    [navigate],
  );

  // Sync search text to URL
  useEffect(() => {
    patch({ q: term || undefined });
  }, [term, patch]);

  // Sync local panel state when URL changes while panel is closed
  useEffect(() => {
    if (!showFilters) {
      setLocalCategory(appliedCategory);
      setLocalCity(appliedCity);
      setLocalMinRating(appliedMinRating);
      setLocalMinPrice(appliedMinPrice);
      setLocalMaxPrice(appliedMaxPrice);
      setLocalFeatured(appliedFeatured);
      setLocalHasReviews(appliedHasReviews);
      setLocalSort(appliedSort);
    }
  }, [
    showFilters,
    appliedCategory,
    appliedCity,
    appliedMinRating,
    appliedMinPrice,
    appliedMaxPrice,
    appliedFeatured,
    appliedHasReviews,
    appliedSort,
  ]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);

      // Budget filter — restrict by vendor_services
      let budgetIds: string[] | null = null;
      if (appliedMinPrice > 0 || appliedMaxPrice > 0) {
        let sq = supabase.from("vendor_services").select("vendor_id");
        if (appliedMinPrice > 0) sq = sq.gte("price", appliedMinPrice);
        if (appliedMaxPrice > 0) sq = sq.lte("price", appliedMaxPrice);
        const { data: svc } = await sq;
        budgetIds = Array.from(
          new Set((svc ?? []).map((s) => s.vendor_id).filter(Boolean) as string[]),
        );
        if (budgetIds.length === 0) {
          if (!cancelled) {
            setResults([]);
            setLoading(false);
          }
          return;
        }
      }

      let query = supabase
        .from("vendors")
        .select(
          "id, business_name, business_type, city, rating, total_reviews, cover_image_url, is_featured",
        )
        .eq("verification_status", "approved")
        .limit(60);

      if (appliedCategory !== "all") query = query.eq("business_type", appliedCategory);
      if (appliedCity) query = query.ilike("city", `%${appliedCity}%`);
      if (appliedMinRating > 0) query = query.gte("rating", appliedMinRating);
      if (appliedFeatured) query = query.eq("is_featured", true);
      if (appliedHasReviews) query = query.gt("total_reviews", 0);
      if (budgetIds) query = query.in("id", budgetIds);
      if (term) {
        query = query.or(
          `business_name.ilike.%${term}%,description.ilike.%${term}%`,
        );
      }

      if (appliedSort === "newest") query = query.order("created_at", { ascending: false });
      else if (appliedSort === "name") query = query.order("business_name", { ascending: true });
      else query = query.order("rating", { ascending: false });

      const { data } = await query;
      let rows = (data as VendorHit[]) ?? [];
      // price sorts: client-side based on min service price
      if (appliedSort === "price_asc" || appliedSort === "price_desc") {
        const ids = rows.map((r) => r.id);
        if (ids.length) {
          const { data: svc } = await supabase
            .from("vendor_services")
            .select("vendor_id, price")
            .in("vendor_id", ids);
          const min = new Map<string, number>();
          (svc ?? []).forEach((s) => {
            const cur = min.get(s.vendor_id!);
            if (cur === undefined || Number(s.price) < cur) min.set(s.vendor_id!, Number(s.price));
          });
          rows = [...rows].sort((a, b) => {
            const av = min.get(a.id) ?? Infinity;
            const bv = min.get(b.id) ?? Infinity;
            return appliedSort === "price_asc" ? av - bv : bv - av;
          });
        }
      }
      if (!cancelled) {
        setResults(rows);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [
    term,
    appliedCategory,
    appliedCity,
    appliedMinRating,
    appliedMinPrice,
    appliedMaxPrice,
    appliedFeatured,
    appliedHasReviews,
    appliedSort,
  ]);

  const heading = useMemo(
    () => (term ? t("search_page.results_for", { term }) : t("search_page.discover")),
    [term, t],
  );

  const activeCount =
    (appliedCategory !== "all" ? 1 : 0) +
    (appliedCity ? 1 : 0) +
    (appliedMinRating > 0 ? 1 : 0) +
    (appliedMinPrice > 0 || appliedMaxPrice > 0 ? 1 : 0) +
    (appliedFeatured ? 1 : 0) +
    (appliedHasReviews ? 1 : 0);

  const applyFilters = () => {
    navigate({
      search: (prev: Search) => ({
        ...prev,
        q: term || undefined,
        category: localCategory === "all" ? undefined : localCategory,
        city: localCity || undefined,
        minRating: localMinRating || undefined,
        minPrice: localMinPrice || undefined,
        maxPrice: localMaxPrice || undefined,
        featured: localFeatured || undefined,
        hasReviews: localHasReviews || undefined,
        sort: localSort,
      }),
      replace: true,
    });
  };

  const clearFilters = () => {
    setLocalCategory("all");
    setLocalCity("");
    setLocalMinRating(0);
    setLocalMinPrice(0);
    setLocalMaxPrice(0);
    setLocalFeatured(false);
    setLocalHasReviews(false);
    setLocalSort("rating");
    navigate({
      search: (prev: Search) => ({ q: prev.q }),
      replace: true,
    });
  };

  const categoryOptions = categories?.map((c) => ({ value: c.slug, label: c.name })) ??
    BUSINESS_TYPES.map((b) => ({ value: b, label: b.replace(/_/g, " ") }));

  const filtersChanged =
    localCategory !== appliedCategory ||
    localCity !== appliedCity ||
    localMinRating !== appliedMinRating ||
    localMinPrice !== appliedMinPrice ||
    localMaxPrice !== appliedMaxPrice ||
    localFeatured !== appliedFeatured ||
    localHasReviews !== appliedHasReviews ||
    localSort !== appliedSort;

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-5xl space-y-5 p-4 md:p-6">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-2xl font-bold tracking-tight">{t("search_page.title")}</h1>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters((v) => !v)}
            className="gap-2"
          >
            <SlidersHorizontal className="h-4 w-4" />
            {t("search_page.filters")}
            {activeCount > 0 && (
              <Badge variant="secondary" className="ml-1">{activeCount}</Badge>
            )}
          </Button>
        </div>

        <div className="relative">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder={t("search_page.search_placeholder")}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="pl-9"
          />
        </div>

        {showFilters && (
          <Card>
            <CardContent className="grid gap-4 p-4 sm:grid-cols-2 xl:grid-cols-3">
              <div className="space-y-2 min-w-0">
                <Label>{t("search_page.category")}</Label>
                <Select value={localCategory} onValueChange={(v) => setLocalCategory(v)}>
                  <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t("search_page.all_categories")}</SelectItem>
                    {categoryOptions.map((o) => (
                      <SelectItem key={o.value} value={o.value} className="capitalize">{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2 min-w-0">
                <Label>{t("search_page.city")}</Label>
                <Input value={localCity} onChange={(e) => setLocalCity(e.target.value)} placeholder={t("search_page.city_placeholder")} className="w-full" />
              </div>

              <div className="space-y-2 min-w-0">
                <Label>{t("search_page.sort_by")}</Label>
                <Select value={localSort} onValueChange={(v) => setLocalSort(v as NonNullable<Search["sort"]>)}>
                  <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="rating">{t("search_page.sort_rating")}</SelectItem>
                    <SelectItem value="newest">{t("search_page.sort_newest")}</SelectItem>
                    <SelectItem value="name">{t("search_page.sort_name")}</SelectItem>
                    <SelectItem value="price_asc">{t("search_page.sort_price_asc")}</SelectItem>
                    <SelectItem value="price_desc">{t("search_page.sort_price_desc")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>{t("search_page.min_rating", { value: localMinRating || t("search_page.any") })}</Label>
                <Slider
                  value={[localMinRating]}
                  min={0}
                  max={5}
                  step={0.5}
                  onValueChange={(v) => setLocalMinRating(v[0])}
                />
              </div>

              <div className="space-y-2">
                <Label>{t("search_page.min_price")}</Label>
                <Input
                  type="number"
                  min={0}
                  value={localMinPrice || ""}
                  onChange={(e) => setLocalMinPrice(Number(e.target.value) || 0)}
                  placeholder="0"
                />
              </div>

              <div className="space-y-2">
                <Label>{t("search_page.max_price")}</Label>
                <Input
                  type="number"
                  min={0}
                  value={localMaxPrice || ""}
                  onChange={(e) => setLocalMaxPrice(Number(e.target.value) || 0)}
                  placeholder={t("search_page.any")}
                />
              </div>

              <div className="flex items-center justify-between rounded-lg border p-3">
                <Label htmlFor="featured" className="cursor-pointer">{t("search_page.featured_only")}</Label>
                <Switch id="featured" checked={localFeatured} onCheckedChange={(v) => setLocalFeatured(v)} />
              </div>

              <div className="flex items-center justify-between rounded-lg border p-3">
                <Label htmlFor="reviews" className="cursor-pointer">{t("search_page.has_reviews")}</Label>
                <Switch id="reviews" checked={localHasReviews} onCheckedChange={(v) => setLocalHasReviews(v)} />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:col-span-2 xl:col-span-3">
                <Button
                  onClick={applyFilters}
                  disabled={!filtersChanged}
                  className="w-full sm:flex-1"
                >
                  {t("search_page.apply")}
                </Button>
                <Button variant="outline" onClick={clearFilters} className="w-full sm:w-auto gap-2 whitespace-nowrap">
                  <X className="h-4 w-4" /> {t("search_page.clear")}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">{heading}</p>
          <p className="text-xs text-muted-foreground">{t("search_page.result", { count: results.length })}</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-16 text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : results.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center text-sm text-muted-foreground">
              {t("search_page.empty")}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {results.map((v) => (
              <Link key={v.id} to="/vendors/$vendorId" params={{ vendorId: v.id }} className="block min-w-0">
                <Card className="h-full overflow-hidden transition hover:shadow-md">
                  {v.cover_image_url && (
                    <div className="aspect-[16/9] w-full overflow-hidden bg-muted">
                      <img src={v.cover_image_url} alt={v.business_name} className="h-full w-full object-cover" loading="lazy" />
                    </div>
                  )}
                  <CardContent className="space-y-1.5 p-3">
                    <p className="truncate text-sm font-semibold" title={v.business_name}>
                      {v.business_name}
                    </p>
                    <Badge variant="secondary" className="max-w-full px-2 py-0 text-[10px] capitalize">
                      <span className="truncate">{v.business_type.replace(/_/g, " ")}</span>
                    </Badge>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted-foreground">
                      {v.city && (
                        <span className="flex min-w-0 items-center gap-1">
                          <MapPin className="h-3 w-3 shrink-0" />
                          <span className="truncate">{v.city}</span>
                        </span>
                      )}
                      <span className="flex shrink-0 items-center gap-1">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {Number(v.rating).toFixed(1)} ({v.total_reviews})
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
