import { supabase } from "@/lib/supabase";

export type CategoryRow = {
  id: string;
  slug: string;
  name: string;
  name_ar: string | null;
  name_ckb: string | null;
  description: string | null;
  icon: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
};

export const categoriesApi = {
  async list(): Promise<CategoryRow[]> {
    const { data, error } = await (supabase.from("categories") as any)
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });
    if (error) throw error;
    return (data ?? []) as CategoryRow[];
  },
};

export function localizedCategoryName(
  c: Pick<CategoryRow, "name" | "name_ar" | "name_ckb">,
  lang: string,
): string {
  if (lang === "ar" && c.name_ar) return c.name_ar;
  if (lang === "ckb" && c.name_ckb) return c.name_ckb;
  return c.name;
}
