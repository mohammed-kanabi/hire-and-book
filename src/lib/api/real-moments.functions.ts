import { supabase } from "@/integrations/supabase/client";

export type RealMoment = {
  id: string;
  image_url: string;
  caption: string;
  position: number;
  is_active: boolean;
};

export async function listActiveRealMoments(): Promise<RealMoment[]> {
  const { data, error } = await supabase
    .from("real_moments")
    .select("id, image_url, caption, position, is_active")
    .eq("is_active", true)
    .order("position", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as RealMoment[];
}

export async function listAllRealMoments(): Promise<RealMoment[]> {
  const { data, error } = await supabase
    .from("real_moments")
    .select("id, image_url, caption, position, is_active")
    .order("position", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as RealMoment[];
}

export async function upsertRealMoment(input: {
  id?: string;
  image_url: string;
  caption?: string;
  position?: number;
  is_active?: boolean;
}): Promise<{ ok: boolean; id: string }> {
  const payload = {
    image_url: input.image_url,
    caption: input.caption ?? "",
    position: input.position ?? 0,
    is_active: input.is_active ?? true,
  };
  if (input.id) {
    const { error } = await supabase.from("real_moments").update(payload).eq("id", input.id);
    if (error) throw new Error(error.message);
    return { ok: true, id: input.id };
  }
  const { data: inserted, error } = await supabase
    .from("real_moments")
    .insert(payload)
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  return { ok: true, id: (inserted as { id: string }).id };
}

export async function deleteRealMoment(input: { id: string }): Promise<{ ok: boolean }> {
  const { error } = await supabase.from("real_moments").delete().eq("id", input.id);
  if (error) throw new Error(error.message);
  return { ok: true };
}
