import { supabase } from "@/integrations/supabase/client";

export async function adminListServices() {
  const { data, error } = await supabase
    .from("vendor_services")
    .select(
      "id, vendor_id, name, description, price, duration, created_at, vendors(business_name, business_type)",
    )
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return { services: data ?? [] };
}

export async function adminDeleteService(input: { id: string }) {
  const { error } = await supabase.from("vendor_services").delete().eq("id", input.id);
  if (error) throw new Error(error.message);
  return { ok: true };
}

/** Requires service role — delegated to the delete-user Edge Function. */
export async function adminDeleteUser(input: { userId: string }) {
  const { data, error } = await supabase.functions.invoke("delete-user", {
    body: { userId: input.userId },
  });
  if (error) throw new Error(error.message);
  return data as { ok: boolean };
}
