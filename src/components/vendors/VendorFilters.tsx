import { useTranslation } from "react-i18next";

import { Input, Select } from "@/components/forms";
import { Button } from "@/components/common/Button";
import { useCategories } from "@/services/queries/useCategories";
import { BUSINESS_TYPES } from "@/utils/validators";
import { localizedCategoryName } from "@/services/api/categories.api";
import type { VendorFilters, VendorSort } from "@/@types/vendor.types";

export interface VendorFiltersProps {
  value: VendorFilters;
  onChange: (patch: Partial<VendorFilters>) => void;
  onReset: () => void;
}

export function VendorFiltersBar({ value, onChange, onReset }: VendorFiltersProps) {
  const { t, i18n } = useTranslation("vendors");
  const { data: categories } = useCategories();
  const lang = i18n.resolvedLanguage ?? i18n.language ?? "en";

  const categoryOptions = [
    { value: "all", label: t("filters.all_categories") },
    ...(categories && categories.length > 0
      ? categories.map((c) => ({ value: c.slug, label: localizedCategoryName(c, lang) }))
      : BUSINESS_TYPES.map((b) => ({
          value: b,
          label: t(`business_types.${b}`),
        }))),
  ];


  const ratingOptions = [
    { value: "0", label: t("filters.any_rating") },
    { value: "3", label: "3+" },
    { value: "4", label: "4+" },
    { value: "4.5", label: "4.5+" },
  ];

  const sortOptions: { value: VendorSort; label: string }[] = [
    { value: "rating", label: t("filters.sort_rating") },
    { value: "newest", label: t("filters.sort_newest") },
    { value: "name", label: t("filters.sort_name") },
  ];

  return (
    <div className="grid gap-3 rounded-xl border border-border bg-card p-4 md:grid-cols-2 lg:grid-cols-5">
      <Input
        label={t("filters.search_placeholder")}
        value={value.query ?? ""}
        onChange={(e) => onChange({ query: e.target.value, page: 1 })}
      />
      <Select
        label={t("filters.category")}
        value={value.category ?? "all"}
        options={categoryOptions}
        onChange={(e) =>
          onChange({ category: e.target.value as VendorFilters["category"], page: 1 })
        }
      />
      <Input
        label={t("filters.city")}
        placeholder={t("filters.city_placeholder")}
        value={value.city ?? ""}
        onChange={(e) => onChange({ city: e.target.value, page: 1 })}
      />
      <Select
        label={t("filters.min_rating")}
        value={String(value.minRating ?? 0)}
        options={ratingOptions}
        onChange={(e) =>
          onChange({ minRating: Number(e.target.value) || 0, page: 1 })
        }
      />
      <Select
        label={t("filters.sort")}
        value={value.sort ?? "rating"}
        options={sortOptions}
        onChange={(e) => onChange({ sort: e.target.value as VendorSort, page: 1 })}
      />
      <div className="md:col-span-2 lg:col-span-5">
        <Button variant="ghost" size="sm" onClick={onReset} type="button">
          {t("filters.reset")}
        </Button>
      </div>
    </div>
  );
}