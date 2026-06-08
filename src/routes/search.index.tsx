import { useEffect, useMemo, useState } from "react";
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
import { useCategories } from "@/services/queries/useCategories";
import { BUSINESS_TYPES } from "@/utils/validators";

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
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const { data: categories } = useCategories();

  const [input, setInput] = useState(search.q ?? "");
  const term = useDebounced(input.trim(), 300);
  const [city, setCity] = useState(search.city ?? "");
  const cityTerm = useDebounced(city.trim(), 300);
  const [results, setResults] = useState<VendorHit[]>([]);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const category = search.category ?? "all";
  const minRating = search.minRating ?? 0;
  const minPrice = search.minPrice ?? 0;
  const maxPrice = search.maxPrice ?? 0;
  const featured = search.featured ?? false;
  const hasReviews = search.hasReviews ?? false;
  const sort = search.sort ?? "rating";

  const patch = (p: Partial<Search>) =>
    navigate({ search: (prev: Search) => ({ ...prev, ...p }), replace: true });

  // sync q and city to URL
  useEffect(() => {
    patch({ q: term || undefined });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [term]);
  useEffect(() => {
    patch({ city: cityTerm || undefined });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cityTerm]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);

      // Budget filter — restrict by vendor_services
      let budgetIds: string[] | null = null;
      if (minPrice > 0 || maxPrice > 0) {
        let sq = supabase.from("vendor_services").select("vendor_id");
        if (minPrice > 0) sq = sq.gte("price", minPrice);
        if (maxPrice > 0) sq = sq.lte("price", maxPrice);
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

      if (category !== "all") query = query.eq("business_type", category);
      if (cityTerm) query = query.ilike("city", `%${cityTerm}%`);
      if (minRating > 0) query = query.gte("rating", minRating);
      if (featured) query = query.eq("is_featured", true);
      if (hasReviews) query = query.gt("total_reviews", 0);
      if (budgetIds) query = query.in("id", budgetIds);
      if (term) {
        query = query.or(
          `business_name.ilike.%${term}%,description.ilike.%${term}%`,
        );
      }

      if (sort === "newest") query = query.order("created_at", { ascending: false });
      else if (sort === "name") query = query.order("business_name", { ascending: true });
      else query = query.order("rating", { ascending: false });

      const { data } = await query;
      let rows = (data as VendorHit[]) ?? [];
      // price sorts: client-side based on min service price
      if (sort === "price_asc" || sort === "price_desc") {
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
            return sort === "price_asc" ? av - bv : bv - av;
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
  }, [term, cityTerm, category, minRating, minPrice, maxPrice, featured, hasReviews, sort]);

  const heading = useMemo(
    () => (term ? `Results for "${term}"` : "Discover vendors"),
    [term],
  );

  const activeCount =
    (category !== "all" ? 1 : 0) +
    (cityTerm ? 1 : 0) +
    (minRating > 0 ? 1 : 0) +
    (minPrice > 0 || maxPrice > 0 ? 1 : 0) +
    (featured ? 1 : 0) +
    (hasReviews ? 1 : 0);

  const resetAll = () => {
    setInput("");
    setCity("");
    navigate({ search: {}, replace: true });
  };

  const categoryOptions = categories?.map((c) => ({ value: c.slug, label: c.name })) ??
    BUSINESS_TYPES.map((b) => ({ value: b, label: b.replace(/_/g, " ") }));

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-5xl space-y-5 p-4 md:p-6">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-2xl font-bold tracking-tight">Search</h1>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters((v) => !v)}
            className="gap-2"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {activeCount > 0 && (
              <Badge variant="secondary" className="ml-1">{activeCount}</Badge>
            )}
          </Button>
        </div>

        <div className="relative">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search vendors, cities, services…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="pl-9"
          />
        </div>

        {showFilters && (
          <Card>
            <CardContent className="grid gap-4 p-4 md:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={category} onValueChange={(v) => patch({ category: v === "all" ? undefined : v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All categories</SelectItem>
                    {categoryOptions.map((o) => (
                      <SelectItem key={o.value} value={o.value} className="capitalize">{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>City</Label>
                <Input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Erbil, Duhok…" />
              </div>

              <div className="space-y-2">
                <Label>Sort by</Label>
                <Select value={sort} onValueChange={(v) => patch({ sort: v as Search["sort"] })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="rating">Top rated</SelectItem>
                    <SelectItem value="newest">Newest</SelectItem>
                    <SelectItem value="name">Name A–Z</SelectItem>
                    <SelectItem value="price_asc">Price: low to high</SelectItem>
                    <SelectItem value="price_desc">Price: high to low</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Minimum rating: {minRating || "Any"}</Label>
                <Slider
                  value={[minRating]}
                  min={0}
                  max={5}
                  step={0.5}
                  onValueChange={(v) => patch({ minRating: v[0] || undefined })}
                />
              </div>

              <div className="space-y-2">
                <Label>Min price</Label>
                <Input
                  type="number"
                  min={0}
                  value={minPrice || ""}
                  onChange={(e) => patch({ minPrice: Number(e.target.value) || undefined })}
                  placeholder="0"
                />
              </div>

              <div className="space-y-2">
                <Label>Max price</Label>
                <Input
                  type="number"
                  min={0}
                  value={maxPrice || ""}
                  onChange={(e) => patch({ maxPrice: Number(e.target.value) || undefined })}
                  placeholder="Any"
                />
              </div>

              <div className="flex items-center justify-between rounded-lg border p-3">
                <Label htmlFor="featured" className="cursor-pointer">Featured only</Label>
                <Switch id="featured" checked={featured} onCheckedChange={(v) => patch({ featured: v || undefined })} />
              </div>

              <div className="flex items-center justify-between rounded-lg border p-3">
                <Label htmlFor="reviews" className="cursor-pointer">Has reviews</Label>
                <Switch id="reviews" checked={hasReviews} onCheckedChange={(v) => patch({ hasReviews: v || undefined })} />
              </div>

              <div className="flex items-end">
                <Button variant="ghost" onClick={resetAll} className="w-full gap-2">
                  <X className="h-4 w-4" /> Reset all
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">{heading}</p>
          <p className="text-xs text-muted-foreground">{results.length} result{results.length === 1 ? "" : "s"}</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-16 text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : results.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center text-sm text-muted-foreground">
              No vendors match your filters.
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((v) => (
              <Link key={v.id} to="/vendors/$vendorId" params={{ vendorId: v.id }} className="block">
                <Card className="overflow-hidden transition hover:shadow-md">
                  {v.cover_image_url && (
                    <div className="aspect-[16/9] w-full overflow-hidden bg-muted">
                      <img src={v.cover_image_url} alt={v.business_name} className="h-full w-full object-cover" loading="lazy" />
                    </div>
                  )}
                  <CardContent className="space-y-1.5 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate font-semibold">{v.business_name}</p>
                      <Badge variant="secondary" className="capitalize">
                        {v.business_type.replace(/_/g, " ")}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      {v.city && (
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />
                          {v.city}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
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
