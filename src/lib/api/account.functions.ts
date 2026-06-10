import { supabase } from "@/integrations/supabase/client";

/** Permanently delete the signed-in user via the delete-user Edge Function. */
export async function deleteMyAccount() {
  const { data, error } = await supabase.functions.invoke("delete-user", {
    body: { deleteCurrentUser: true },
  });
  if (error) throw new Error(error.message);
  return data as { ok: boolean };
}
