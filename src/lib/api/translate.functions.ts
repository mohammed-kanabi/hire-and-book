import { supabase } from "@/integrations/supabase/client";

/** Translate a short label into Arabic and Sorani Kurdish via the translate Edge Function. */
export async function translateCategoryName(input: {
  text: string;
}): Promise<{ ar: string; ckb: string }> {
  const { data, error } = await supabase.functions.invoke("translate", {
    body: { text: input.text },
  });
  if (error) throw new Error(error.message);
  return data as { ar: string; ckb: string };
}
