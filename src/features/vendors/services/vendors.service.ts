import { supabase } from "@/lib/supabase";
import type {
  Vendor,
  VendorFilters,
  VendorInsert,
  VendorListPage,
  VendorPortfolioInsert,
  VendorPortfolioItem,
  VendorService,
  VendorServiceInsert,
  VendorUpdate,
} from "@/@types/vendor.types";
import type { Database } from "@/@types/database.types";

type BookingRow = Database["public"]["Tables"]["bookings"]["Row"];
type ReviewRow = Database["public"]["Tables"]["reviews"]["Row"];

/**
 * Typed Supabase access for the Vendor domain. All calls are RLS-aware —
 * policies allow public reads of approved vendors and owner-only writes.
 */
export const vendorsApi = {
  async list(filters: VendorFilters = {}): Promise<VendorListPage> {
    const page = Math.max(1, filters.page ?? 1);
    const pageSize = Math.min(48, Math.max(1, filters.pageSize ?? 12));
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    // Budget filter: resolve vendor IDs that have at least one service in range
    let budgetVendorIds: string[] | null = null;
    if (
      (filters.minPrice && filters.minPrice > 0) ||
      (filters.maxPrice && filters.maxPrice > 0)
    ) {
      let sq = supabase.from("vendor_services").select("vendor_id");
      if (filters.minPrice && filters.minPrice > 0)
        sq = sq.gte("price", filters.minPrice);
      if (filters.maxPrice && filters.maxPrice > 0)
        sq = sq.lte("price", filters.maxPrice);
      const { data: svc, error: svcErr } = await sq;
      if (svcErr) throw svcErr;
      budgetVendorIds = Array.from(
        new Set((svc ?? []).map((s) => s.vendor_id).filter(Boolean) as string[]),
      );
      if (budgetVendorIds.length === 0) {
        return { data: [], total: 0, page, pageSize };
      }
    }

    let q = supabase
      .from("vendors")
      .select("*", { count: "exact" })
      .eq("verification_status", "approved");

    if (filters.category && filters.category !== "all") {
      q = q.eq("business_type", filters.category);
    }
    if (filters.city) q = q.ilike("city", `%${filters.city}%`);
    if (filters.query) q = q.ilike("business_name", `%${filters.query}%`);
    if (filters.minRating && filters.minRating > 0) {
      q = q.gte("rating", filters.minRating);
    }
    if (filters.featuredOnly) q = q.eq("is_featured", true);
    if (filters.hasReviews) q = q.gt("total_reviews", 0);
    if (budgetVendorIds) q = q.in("id", budgetVendorIds);

    const sort = filters.sort ?? "rating";
    if (sort === "newest") q = q.order("created_at", { ascending: false });
    else if (sort === "name") q = q.order("business_name", { ascending: true });
    else q = q.order("rating", { ascending: false });

    const { data, error, count } = await q.range(from, to);
    if (error) throw error;
    return { data: (data ?? []) as Vendor[], total: count ?? 0, page, pageSize };
  },

  async featured(limit = 6): Promise<Vendor[]> {
    const { data, error } = await supabase
      .from("vendors")
      .select("*")
      .eq("verification_status", "approved")
      .eq("is_featured", true)
      .order("rating", { ascending: false })
      .limit(limit);
    if (error) throw error;
    return (data ?? []) as Vendor[];
  },

  async get(id: string): Promise<Vendor | null> {
    const { data, error } = await supabase
      .from("vendors")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  async getByUser(userId: string): Promise<Vendor | null> {
    const { data, error } = await supabase
      .from("vendors")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  async services(vendorId: string): Promise<VendorService[]> {
    const { data, error } = await supabase
      .from("vendor_services")
      .select("*")
      .eq("vendor_id", vendorId)
      .order("created_at", { ascending: true });
    if (error) throw error;
    return data ?? [];
  },

  async portfolio(vendorId: string): Promise<VendorPortfolioItem[]> {
    const { data, error } = await supabase
      .from("vendor_portfolio")
      .select("*")
      .eq("vendor_id", vendorId)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data ?? [];
  },

  async availability(vendorId: string) {
    const { data, error } = await supabase
      .from("vendor_availability")
      .select("*")
      .eq("vendor_id", vendorId)
      .order("date", { ascending: true });
    if (error) throw error;
    return data ?? [];
  },

  async reviews(vendorId: string, limit = 10): Promise<ReviewRow[]> {
    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .eq("vendor_id", vendorId)
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data ?? [];
  },

  async incomingBookings(vendorId: string): Promise<BookingRow[]> {
    const { data, error } = await supabase
      .from("bookings")
      .select("*")
      .eq("vendor_id", vendorId)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data ?? [];
  },

  async create(payload: VendorInsert): Promise<Vendor> {
    const { data, error } = await supabase
      .from("vendors")
      .insert(payload)
      .select()
      .single();
    if (error) throw error;
    // Promote profile to vendor role. RLS allows updating own profile.
    await supabase.from("profiles").update({ role: "vendor" }).eq("id", payload.user_id);
    return data;
  },

  async update(id: string, patch: VendorUpdate): Promise<Vendor> {
    const { data, error } = await supabase
      .from("vendors")
      .update(patch)
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // ---- services ----
  async addService(payload: VendorServiceInsert): Promise<VendorService> {
    const { data, error } = await supabase
      .from("vendor_services")
      .insert(payload)
      .select()
      .single();
    if (error) throw error;
    return data;
  },
  async updateService(
    id: string,
    patch: Database["public"]["Tables"]["vendor_services"]["Update"],
  ): Promise<VendorService> {
    const { data, error } = await supabase
      .from("vendor_services")
      .update(patch)
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },
  async deleteService(id: string): Promise<void> {
    const { error } = await supabase.from("vendor_services").delete().eq("id", id);
    if (error) throw error;
  },

  // ---- portfolio ----
  async addPortfolioItem(payload: VendorPortfolioInsert): Promise<VendorPortfolioItem> {
    const { data, error } = await supabase
      .from("vendor_portfolio")
      .insert(payload)
      .select()
      .single();
    if (error) throw error;
    return data;
  },
  async deletePortfolioItem(id: string): Promise<void> {
    const { error } = await supabase.from("vendor_portfolio").delete().eq("id", id);
    if (error) throw error;
  },

  // ---- availability ----
  async setAvailability(vendorId: string, date: string, isAvailable: boolean) {
    const { data, error } = await supabase
      .from("vendor_availability")
      .upsert(
        { vendor_id: vendorId, date, is_available: isAvailable },
        { onConflict: "vendor_id,date" },
      )
      .select()
      .single();
    if (error) throw error;
    return data;
  },
  async removeAvailability(id: string): Promise<void> {
    const { error } = await supabase.from("vendor_availability").delete().eq("id", id);
    if (error) throw error;
  },

  // ---- packages ----
  async packages(vendorId: string) {
    const { data, error } = await supabase
      .from("vendor_packages")
      .select("*")
      .eq("vendor_id", vendorId)
      .order("sort_order", { ascending: true })
      .order("price", { ascending: true });
    if (error) throw error;
    return data ?? [];
  },
  async activePackages(vendorId: string) {
    const { data, error } = await supabase
      .from("vendor_packages")
      .select("*")
      .eq("vendor_id", vendorId)
      .eq("is_active", true)
      .order("price", { ascending: true });
    if (error) throw error;
    return data ?? [];
  },
  async addPackage(payload: Database["public"]["Tables"]["vendor_packages"]["Insert"]) {
    const { data, error } = await supabase
      .from("vendor_packages")
      .insert(payload)
      .select()
      .single();
    if (error) throw error;
    return data;
  },
  async updatePackage(
    id: string,
    patch: Database["public"]["Tables"]["vendor_packages"]["Update"],
  ) {
    const { data, error } = await supabase
      .from("vendor_packages")
      .update(patch)
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },
  async deletePackage(id: string): Promise<void> {
    const { error } = await supabase.from("vendor_packages").delete().eq("id", id);
    if (error) throw error;
  },
};