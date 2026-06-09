import { supabase } from "@/lib/supabase";
import type {
  Booking,
  BookingStatus,
  Category,
  Notification,
  Payment,
  Profile,
  UserRole,
  Vendor,
  VerificationStatus,
} from "@/@types/database.types";

/* --------------------------------- helpers -------------------------------- */

async function currentAdminId(): Promise<string> {
  const { data } = await supabase.auth.getUser();
  if (!data.user) throw new Error("Not authenticated");
  return data.user.id;
}

async function logAction(
  action: string,
  target_type: string | null,
  target_id: string | null,
) {
  const admin_id = await currentAdminId();
  await supabase.from("admin_logs").insert({
    admin_id,
    action,
    target_type,
    target_id,
  });
}

async function notify(
  user_id: string,
  type: string,
  title: string,
  body?: string,
  link?: string,
) {
  await supabase
    .from("notifications")
    .insert({ user_id, type, title, body: body ?? null, link: link ?? null });
}

/* --------------------------------- metrics -------------------------------- */

export type AdminMetrics = {
  users: number;
  vendors: number;
  bookingsByStatus: Record<BookingStatus, number>;
  pendingPayments: number;
  revenue: number;
  pendingVendors: number;
};

export type RecentLog = {
  id: string;
  action: string;
  target_type: string | null;
  target_id: string | null;
  created_at: string;
  admin_id: string;
};

/* --------------------------------- API ------------------------------------ */

export const adminApi = {
  /* metrics & activity */
  async metrics(): Promise<AdminMetrics> {
    const head = { count: "exact" as const, head: true };
    const [
      usersRes,
      vendorsRes,
      pendingPay,
      pendingVendors,
      bookings,
      paidPayments,
    ] = await Promise.all([
      supabase.from("profiles").select("*", head),
      supabase.from("vendors").select("*", head),
      supabase
        .from("payments")
        .select("*", head)
        .eq("status", "pending_review"),
      supabase
        .from("vendors")
        .select("*", head)
        .eq("verification_status", "pending"),
      supabase.from("bookings").select("status"),
      supabase.from("payments").select("amount").eq("status", "confirmed"),
    ]);

    const bookingsByStatus: Record<BookingStatus, number> = {
      requested: 0,
      under_discussion: 0,
      approved: 0,
      payment_pending: 0,
      paid: 0,
      completed: 0,
      rejected: 0,
      cancelled: 0,
    };
    (bookings.data ?? []).forEach((b) => {
      bookingsByStatus[b.status as BookingStatus]++;
    });

    const revenue = (paidPayments.data ?? []).reduce(
      (sum, p) => sum + Number(p.amount || 0),
      0,
    );

    return {
      users: usersRes.count ?? 0,
      vendors: vendorsRes.count ?? 0,
      bookingsByStatus,
      pendingPayments: pendingPay.count ?? 0,
      pendingVendors: pendingVendors.count ?? 0,
      revenue,
    };
  },

  async recentActivity(limit = 10): Promise<RecentLog[]> {
    const { data, error } = await supabase
      .from("admin_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) throw error;
    return (data ?? []) as RecentLog[];
  },

  /* users */
  async listUsers(query?: string): Promise<Profile[]> {
    let q = supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });
    if (query && query.trim()) {
      q = q.or(
        `first_name.ilike.%${query}%,last_name.ilike.%${query}%,email.ilike.%${query}%`,
      );
    }
    const { data, error } = await q;
    if (error) throw error;
    return data ?? [];
  },

  async setUserActive(id: string, is_active: boolean) {
    const { error } = await supabase
      .from("profiles")
      .update({ is_active })
      .eq("id", id);
    if (error) throw error;
    await logAction(is_active ? "user.activate" : "user.suspend", "profile", id);
  },

  async setUserRole(id: string, role: UserRole) {
    const { error } = await supabase
      .from("profiles")
      .update({ role })
      .eq("id", id);
    if (error) throw error;
    await logAction(`user.role.${role}`, "profile", id);
  },

  async updateUser(id: string, patch: Partial<Profile>) {
    const { error } = await supabase.from("profiles").update(patch).eq("id", id);
    if (error) throw error;
    await logAction("user.update", "profile", id);
  },

  /* vendors */
  async listVendors(query?: string): Promise<Vendor[]> {
    let q = supabase
      .from("vendors")
      .select("*")
      .order("created_at", { ascending: false });
    if (query && query.trim()) {
      q = q.ilike("business_name", `%${query}%`);
    }
    const { data, error } = await q;
    if (error) throw error;
    return data ?? [];
  },

  async pendingVendors(): Promise<Vendor[]> {
    const { data, error } = await supabase
      .from("vendors")
      .select("*")
      .eq("verification_status", "pending")
      .order("created_at", { ascending: true });
    if (error) throw error;
    return data ?? [];
  },

  async setVendorVerification(id: string, status: VerificationStatus) {
    const { data, error } = await supabase
      .from("vendors")
      .update({ verification_status: status })
      .eq("id", id)
      .select("user_id, business_name")
      .single();
    if (error) throw error;
    await logAction(`vendor.verification.${status}`, "vendor", id);
    if (data?.user_id) {
      await notify(
        data.user_id,
        "vendor_verification",
        status === "approved"
          ? "Your vendor account is approved"
          : "Vendor verification update",
        `${data.business_name}: ${status}`,
        "/vendor/manage",
      );
    }
  },

  async toggleFeatured(id: string, is_featured: boolean) {
    const { error } = await supabase
      .from("vendors")
      .update({ is_featured })
      .eq("id", id);
    if (error) throw error;
    await logAction(is_featured ? "vendor.feature" : "vendor.unfeature", "vendor", id);
  },

  async updateVendor(id: string, patch: Partial<Vendor>) {
    const { error } = await supabase.from("vendors").update(patch).eq("id", id);
    if (error) throw error;
    await logAction("vendor.update", "vendor", id);
  },

  async deleteVendor(id: string) {
    const { error } = await supabase.from("vendors").delete().eq("id", id);
    if (error) throw error;
    await logAction("vendor.delete", "vendor", id);
  },

  /* bookings */
  async listBookings(status?: BookingStatus | "all"): Promise<Booking[]> {
    let q = supabase
      .from("bookings")
      .select("*")
      .order("created_at", { ascending: false });
    if (status && status !== "all") q = q.eq("status", status);
    const { data, error } = await q;
    if (error) throw error;
    return data ?? [];
  },

  async getBooking(id: string) {
    const { data, error } = await supabase
      .from("bookings")
      .select("*")
      .eq("id", id)
      .single();
    if (error) throw error;
    return data;
  },

  async setBookingStatus(id: string, status: BookingStatus, note?: string) {
    const { data, error } = await supabase
      .from("bookings")
      .update({ status, ...(note ? { notes: note } : {}) })
      .eq("id", id)
      .select("user_id")
      .single();
    if (error) throw error;
    await logAction(`booking.status.${status}`, "booking", id);
    if (data?.user_id) {
      await notify(
        data.user_id,
        "booking_status",
        "Booking update",
        `Status: ${status}`,
        `/bookings/${id}`,
      );
    }
  },

  /* payments */
  async listPayments(status?: "pending_review" | "confirmed" | "rejected" | "all") {
    let q = supabase
      .from("payments")
      .select("*")
      .order("created_at", { ascending: false });
    if (status && status !== "all") q = q.eq("status", status);
    const { data, error } = await q;
    if (error) throw error;
    return data ?? [];
  },

  async receiptSignedUrl(payment: Payment): Promise<string | null> {
    if (!payment.receipt_url) return null;
    // Stored as a bucket key like "payment-receipts/uid/file.png" or just "uid/file.png".
    const key = payment.receipt_url.replace(/^payment-receipts\//, "");
    const { data, error } = await supabase.storage
      .from("payment-receipts")
      .createSignedUrl(key, 60 * 10);
    if (error) return payment.receipt_url; // fallback to raw URL if already public
    return data?.signedUrl ?? null;
  },

  async confirmPayment(payment: Payment) {
    const admin_id = await currentAdminId();
    const { error } = await supabase
      .from("payments")
      .update({
        status: "confirmed",
        confirmed_by: admin_id,
        confirmed_at: new Date().toISOString(),
      })
      .eq("id", payment.id);
    if (error) throw error;

    // Mark booking completed
    await supabase
      .from("bookings")
      .update({ status: "completed" })
      .eq("id", payment.booking_id);

    // Create invoice (best-effort)
    const invoice_number = `INV-${Date.now()}`;
    await supabase.from("invoices").insert({
      booking_id: payment.booking_id,
      invoice_number,
      amount: payment.amount,
      total: payment.amount,
      status: "paid",
    });

    await logAction("payment.confirm", "payment", payment.id);
    await notify(
      payment.user_id,
      "payment_confirmed",
      "Payment confirmed",
      "Your payment has been verified.",
      `/bookings/${payment.booking_id}`,
    );
  },

  async rejectPayment(payment: Payment, note: string) {
    const { error } = await supabase
      .from("payments")
      .update({ status: "rejected", note })
      .eq("id", payment.id);
    if (error) throw error;
    await supabase
      .from("bookings")
      .update({ status: "payment_pending" })
      .eq("id", payment.booking_id);
    await logAction("payment.reject", "payment", payment.id);
    await notify(
      payment.user_id,
      "payment_rejected",
      "Payment needs attention",
      note,
      `/bookings/${payment.booking_id}`,
    );
  },

  /* categories */
  async listCategories(): Promise<Category[]> {
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true });
    if (error) throw error;
    return data ?? [];
  },

  async createCategory(input: { name: string; slug: string; sort_order?: number }) {
    const { error } = await supabase.from("categories").insert({
      name: input.name,
      slug: input.slug,
      sort_order: input.sort_order ?? 0,
      is_active: true,
    });
    if (error) throw error;
    await logAction("category.create", "category", input.slug);
  },

  async updateCategory(id: string, patch: Partial<Category>) {
    const { error } = await supabase.from("categories").update(patch).eq("id", id);
    if (error) throw error;
    await logAction("category.update", "category", id);
  },

  async deleteCategory(id: string) {
    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) throw error;
    await logAction("category.delete", "category", id);
  },

  /* homepage content */
  async listHomepage(): Promise<Array<{ id: string; key: string; value: unknown }>> {
    const { data, error } = await supabase
      .from("homepage_content")
      .select("id, key, value")
      .order("key", { ascending: true });
    if (error) throw error;
    return data ?? [];
  },

  async upsertHomepage(key: string, value: unknown) {
    const { error } = await supabase
      .from("homepage_content")
      .upsert({ key, value: value as never }, { onConflict: "key" });
    if (error) throw error;
    await logAction("homepage.upsert", "homepage_content", key);
  },

  /* settings */
  async listSettings(): Promise<Array<{ id: string; key: string; value: unknown }>> {
    const { data, error } = await supabase
      .from("system_settings")
      .select("id, key, value")
      .order("key", { ascending: true });
    if (error) throw error;
    return data ?? [];
  },

  async upsertSetting(key: string, value: unknown) {
    const { error } = await supabase
      .from("system_settings")
      .upsert({ key, value: value as never }, { onConflict: "key" });
    if (error) throw error;
    await logAction("setting.upsert", "system_settings", key);
  },
};

export type { Notification };