import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { SlidersHorizontal, Star, X, Sparkles, MessageSquare } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import type { VendorSort, BusinessType } from "@/@types/vendor.types";

const POPULAR_CITIES = ["Erbil", "Sulaymaniyah", "Duhok", "Baghdad", "Kirkuk"];
const BUDGET_PRESETS: { label: string; min?: number; max?: number }[] = [
  { label: "Any" },
  { label: "< $500", max: 500 },
  { label: "$500 – $1.5k", min: 500, max: 1500 },
  { label: "$1.5k – $5k", min: 1500, max: 5000 },
  { label: "$5k+", min: 5000 },
];

export type VendorFilterValues = {
  q?: string;
  cat?: string;
  city?: string;
  rating?: number;
  minPrice?: number;
  maxPrice?: number;
  featuredOnly?: boolean;
  hasReviews?: boolean;
  sort?: VendorSort;
};

type Props = {
  value: VendorFilterValues;
  categories: { value: BusinessType | "all"; label: string }[];
  activeCount: number;
  onApply: (patch: VendorFilterValues) => void;
  onReset: () => void;
};

export function VendorFiltersSheet({
  value,
  categories,
  activeCount,
  onApply,
  onReset,
}: Props) {
  const { t } = useTranslation("vendors");
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<VendorFilterValues>(value);

  // Resync when sheet opens or external value changes
  useEffect(() => {
    if (open) setDraft(value);
  }, [open, value]);

  const apply = () => {
    onApply(draft);
    setOpen(false);
  };

  const reset = () => {
    setDraft({ sort: "rating" });
    onReset();
    setOpen(false);
  };

  const rating = draft.rating ?? 0;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          className="relative inline-flex h-11 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium text-foreground transition hover:border-primary/40"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filters
          {activeCount > 0 && (
            <span className="ms-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-semibold text-primary-foreground">
              {activeCount}
            </span>
          )}
        </button>
      </SheetTrigger>

      <SheetContent
        side="bottom"
        className="max-h-[88vh] overflow-y-auto rounded-t-[28px] border-border/40 p-0"
      >
        <div className="mx-auto h-1.5 w-12 rounded-full bg-muted-foreground/30 mt-3" />
        <SheetHeader className="px-6 pt-4 text-start">
          <SheetTitle
            className="text-3xl"
            style={{ fontFamily: "var(--font-editorial)" }}
          >
            Refine vendors
          </SheetTitle>
          <p className="text-sm text-muted-foreground">
            Combine filters to find the perfect match.
          </p>
        </SheetHeader>

        <div className="space-y-7 px-6 py-6">
          {/* Search */}
          <div className="space-y-2">
            <Label className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
              Search
            </Label>
            <Input
              value={draft.q ?? ""}
              onChange={(e) => setDraft({ ...draft, q: e.target.value })}
              placeholder={t("filters.search_placeholder")}
              className="h-12 rounded-2xl"
            />
          </div>

          {/* City */}
          <div className="space-y-2">
            <Label className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
              {t("filters.city")}
            </Label>
            <Input
              value={draft.city ?? ""}
              onChange={(e) => setDraft({ ...draft, city: e.target.value })}
              placeholder={t("filters.city_placeholder")}
              className="h-12 rounded-2xl"
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {POPULAR_CITIES.map((c) => {
                const active = (draft.city ?? "").toLowerCase() === c.toLowerCase();
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() =>
                      setDraft({ ...draft, city: active ? undefined : c })
                    }
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-medium transition",
                      active
                        ? "border-transparent bg-foreground text-background"
                        : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
                    )}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category chips */}
          <div className="space-y-3">
            <Label className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
              {t("filters.category")}
            </Label>
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => {
                const active =
                  (draft.cat ?? "all") === (c.value === "all" ? "all" : c.value);
                return (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        cat: c.value === "all" ? undefined : (c.value as string),
                      })
                    }
                    className={cn(
                      "rounded-full border px-4 py-2 text-sm font-medium transition",
                      active
                        ? "border-transparent bg-foreground text-background"
                        : "border-border bg-card text-foreground hover:border-primary/40",
                    )}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sort */}
          <div className="space-y-3">
            <Label className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
              {t("filters.sort")}
            </Label>
            <div className="grid grid-cols-3 gap-2">
              {([
                { v: "rating", l: t("filters.sort_rating") },
                { v: "newest", l: t("filters.sort_newest") },
                { v: "name", l: t("filters.sort_name") },
              ] as const).map((o) => {
                const active = (draft.sort ?? "rating") === o.v;
                return (
                  <button
                    key={o.v}
                    type="button"
                    onClick={() => setDraft({ ...draft, sort: o.v })}
                    className={cn(
                      "rounded-2xl border px-3 py-3 text-sm font-medium transition",
                      active
                        ? "border-primary bg-primary/10 text-foreground ring-2 ring-primary/20"
                        : "border-border bg-card text-foreground hover:border-primary/40",
                    )}
                  >
                    {o.l}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Min rating slider */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                {t("filters.min_rating")}
              </Label>
              <div className="flex items-center gap-1 text-sm font-semibold text-foreground">
                {rating === 0 ? (
                  t("filters.any_rating")
                ) : (
                  <>
                    {rating.toFixed(1)}
                    <Star className="h-3.5 w-3.5 fill-primary text-primary" />
                    +
                  </>
                )}
              </div>
            </div>
            <Slider
              value={[rating]}
              min={0}
              max={5}
              step={0.5}
              onValueChange={(v) =>
                setDraft({ ...draft, rating: v[0] || undefined })
              }
              className="py-2"
            />
            <div className="flex justify-between text-[11px] text-muted-foreground">
              <span>Any</span>
              <span>3+</span>
              <span>4+</span>
              <span>4.5+</span>
              <span>5</span>
            </div>
          </div>

          {/* Budget */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                Budget (per service)
              </Label>
              {(draft.minPrice || draft.maxPrice) && (
                <button
                  type="button"
                  onClick={() =>
                    setDraft({ ...draft, minPrice: undefined, maxPrice: undefined })
                  }
                  className="text-[11px] text-muted-foreground underline-offset-2 hover:underline"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {BUDGET_PRESETS.map((p) => {
                const active =
                  (draft.minPrice ?? undefined) === p.min &&
                  (draft.maxPrice ?? undefined) === p.max;
                return (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() =>
                      setDraft({ ...draft, minPrice: p.min, maxPrice: p.max })
                    }
                    className={cn(
                      "rounded-full border px-3.5 py-2 text-sm font-medium transition",
                      active
                        ? "border-primary bg-primary/10 text-foreground ring-2 ring-primary/20"
                        : "border-border bg-card text-foreground hover:border-primary/40",
                    )}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="relative">
                <span className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                  $
                </span>
                <Input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={draft.minPrice ?? ""}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      minPrice: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  placeholder="Min"
                  className="h-11 rounded-2xl ps-6"
                />
              </div>
              <div className="relative">
                <span className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                  $
                </span>
                <Input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={draft.maxPrice ?? ""}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      maxPrice: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  placeholder="Max"
                  className="h-11 rounded-2xl ps-6"
                />
              </div>
            </div>
          </div>

          {/* Quality toggles */}
          <div className="space-y-3">
            <Label className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
              Quality
            </Label>
            <div className="space-y-2">
              <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-border bg-card px-4 py-3">
                <span className="flex items-center gap-3">
                  <Sparkles className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium text-foreground">
                    Featured vendors only
                  </span>
                </span>
                <Switch
                  checked={!!draft.featuredOnly}
                  onCheckedChange={(v) =>
                    setDraft({ ...draft, featuredOnly: v || undefined })
                  }
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-border bg-card px-4 py-3">
                <span className="flex items-center gap-3">
                  <MessageSquare className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium text-foreground">
                    Has customer reviews
                  </span>
                </span>
                <Switch
                  checked={!!draft.hasReviews}
                  onCheckedChange={(v) =>
                    setDraft({ ...draft, hasReviews: v || undefined })
                  }
                />
              </label>
            </div>
          </div>
        </div>

        <SheetFooter className="sticky bottom-0 flex-row gap-3 border-t border-border/40 bg-background/95 px-6 py-4 backdrop-blur">
          <Button
            type="button"
            variant="outline"
            onClick={reset}
            className="h-12 flex-1 rounded-full"
          >
            <X className="me-1 h-4 w-4" />
            Reset
          </Button>
          <Button
            type="button"
            onClick={apply}
            className="h-12 flex-[2] rounded-full"
          >
            Show results
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
