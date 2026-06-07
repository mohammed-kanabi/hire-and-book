import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Search as SearchIcon, MapPin, Star, Loader2 } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Search = { q?: string };

type VendorHit = {
  id: string;
  business_name: string;
  business_type: string;
  city: string | null;
  rating: number;
  total_reviews: number;
  cover_image_url: string | null;
};

export const Route = createFileRoute("/search/")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    q: typeof s.q === "string" ? s.q : undefined,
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
  const { q } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const [input, setInput] = useState(q ?? "");
  const term = useDebounced(input.trim(), 300);
  const [results, setResults] = useState<VendorHit[]>([]);
  const [loading, setLoading] = useState(false);

  // keep URL in sync
  useEffect(() => {
    navigate({ search: term ? { q: term } : {}, replace: true });
  }, [term, navigate]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      let query = supabase
        .from("vendors")
        .select("id, business_name, business_type, city, rating, total_reviews, cover_image_url")
        .eq("verification_status", "approved")
        .order("rating", { ascending: false })
        .limit(30);
      if (term) {
        query = query.or(
          `business_name.ilike.%${term}%,city.ilike.%${term}%,description.ilike.%${term}%`,
        );
      }
      const { data } = await query;
      if (!cancelled) {
        setResults((data as VendorHit[]) ?? []);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [term]);

  const heading = useMemo(
    () => (term ? `Results for “${term}”` : "Discover vendors"),
    [term],
  );

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-3xl space-y-5 p-4 md:p-6">
        <h1 className="text-2xl font-bold tracking-tight">Search</h1>

        <div className="relative">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            autoFocus
            placeholder="Search vendors, cities, services…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="pl-9"
          />
        </div>

        <p className="text-sm text-muted-foreground">{heading}</p>

        {loading ? (
          <div className="flex justify-center py-16 text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : results.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center text-sm text-muted-foreground">
              No vendors match your search.
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {results.map((v) => (
              <Link
                key={v.id}
                to="/vendors/$vendorId"
                params={{ vendorId: v.id }}
                className="block"
              >
                <Card className="overflow-hidden transition hover:shadow-md">
                  {v.cover_image_url && (
                    <div className="aspect-[16/9] w-full overflow-hidden bg-muted">
                      <img
                        src={v.cover_image_url}
                        alt={v.business_name}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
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
