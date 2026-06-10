import { supabase } from "@/integrations/supabase/client";

export type HeroGalleryImage = {
  id: string;
  image_url: string;
  alt: string;
  position: number;
  is_active: boolean;
};

export async function listActiveHeroImages(): Promise<HeroGalleryImage[]> {
  const { data, error } = await supabase
    .from("hero_gallery_images")
    .select("id, image_url, alt, position, is_active")
    .eq("is_active", true)
    .order("position", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as HeroGalleryImage[];
}

export async function listAllHeroImages(): Promise<HeroGalleryImage[]> {
  const { data, error } = await supabase
    .from("hero_gallery_images")
    .select("id, image_url, alt, position, is_active")
    .order("position", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as HeroGalleryImage[];
}

export async function upsertHeroImage(input: {
  id?: string;
  image_url: string;
  alt?: string;
  position?: number;
  is_active?: boolean;
}): Promise<{ ok: boolean; id: string }> {
  const payload = {
    image_url: input.image_url,
    alt: input.alt ?? "",
    position: input.position ?? 0,
    is_active: input.is_active ?? true,
  };
  if (input.id) {
    const { error } = await supabase
      .from("hero_gallery_images")
      .update(payload)
      .eq("id", input.id);
    if (error) throw new Error(error.message);
    return { ok: true, id: input.id };
  }
  const { data: inserted, error } = await supabase
    .from("hero_gallery_images")
    .insert(payload)
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  return { ok: true, id: (inserted as { id: string }).id };
}

export async function deleteHeroImage(input: { id: string }): Promise<{ ok: boolean }> {
  const { error } = await supabase.from("hero_gallery_images").delete().eq("id", input.id);
  if (error) throw new Error(error.message);
  return { ok: true };
}
