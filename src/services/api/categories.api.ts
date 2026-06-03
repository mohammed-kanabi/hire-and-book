import { supabase } from "@/lib/supabase";
import type { Category } from "@/@types/vendor.types";

export const categoriesApi = {
  async list(): Promise<Category[]> {
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });
    if (error) throw error;
    return data ?? [];
  },
};