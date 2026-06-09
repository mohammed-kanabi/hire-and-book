import { useQuery } from "@tanstack/react-query";

import { categoriesApi } from "@/features/categories/services/categories.service";

export const categoryKeys = {
  all: ["categories"] as const,
};

export function useCategories() {
  return useQuery({
    queryKey: categoryKeys.all,
    queryFn: () => categoriesApi.list(),
    staleTime: 5 * 60_000,
  });
}