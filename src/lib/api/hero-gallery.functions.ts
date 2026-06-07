import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type HeroGalleryImage = {
  id: string;
  image_url: string;
  alt: string;
  position: number;
  is_active: boolean;
};

/** Public read: active hero images, ordered. Uses service role to bypass RLS noise. */
export const listActiveHeroImages = createServerFn({ method: "GET" }).handler(
  async (): Promise<HeroGalleryImage[]> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("hero_gallery_images")
      .select("id, image_url, alt, position, is_active")
      .eq("is_active", true)
      .order("position", { ascending: true });
    if (error) throw new Error(error.message);
    return (data ?? []) as HeroGalleryImage[];
  },
);

async function assertAdmin(userId: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data || data.role !== "admin") throw new Error("Forbidden: admin only");
}

/** Admin: list every image (active + inactive). */
export const listAllHeroImages = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<HeroGalleryImage[]> => {
    await assertAdmin(context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("hero_gallery_images")
      .select("id, image_url, alt, position, is_active")
      .order("position", { ascending: true });
    if (error) throw new Error(error.message);
    return (data ?? []) as HeroGalleryImage[];
  });

const upsertSchema = z.object({
  id: z.string().uuid().optional(),
  image_url: z.string().url().max(2048),
  alt: z.string().max(255).default(""),
  position: z.number().int().min(0).max(100000).default(0),
  is_active: z.boolean().default(true),
});

export const upsertHeroImage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => upsertSchema.parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    if (data.id) {
      const { error } = await supabaseAdmin
        .from("hero_gallery_images")
        .update({
          image_url: data.image_url,
          alt: data.alt,
          position: data.position,
          is_active: data.is_active,
        })
        .eq("id", data.id);
      if (error) throw new Error(error.message);
      return { ok: true, id: data.id };
    }
    const { data: inserted, error } = await supabaseAdmin
      .from("hero_gallery_images")
      .insert({
        image_url: data.image_url,
        alt: data.alt,
        position: data.position,
        is_active: data.is_active,
      })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    return { ok: true, id: inserted.id as string };
  });

export const deleteHeroImage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("hero_gallery_images")
      .delete()
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });