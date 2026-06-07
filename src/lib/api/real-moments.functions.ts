import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type RealMoment = {
  id: string;
  image_url: string;
  caption: string;
  position: number;
  is_active: boolean;
};

/** Public read: active real moments, ordered. */
export const listActiveRealMoments = createServerFn({ method: "GET" }).handler(
  async (): Promise<RealMoment[]> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("real_moments")
      .select("id, image_url, caption, position, is_active")
      .eq("is_active", true)
      .order("position", { ascending: true });
    if (error) throw new Error(error.message);
    return (data ?? []) as RealMoment[];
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

/** Admin: list every moment (active + inactive). */
export const listAllRealMoments = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<RealMoment[]> => {
    await assertAdmin(context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("real_moments")
      .select("id, image_url, caption, position, is_active")
      .order("position", { ascending: true });
    if (error) throw new Error(error.message);
    return (data ?? []) as RealMoment[];
  });

const upsertSchema = z.object({
  id: z.string().uuid().optional(),
  image_url: z.string().url().max(2048),
  caption: z.string().max(280).default(""),
  position: z.number().int().min(0).max(100000).default(0),
  is_active: z.boolean().default(true),
});

export const upsertRealMoment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => upsertSchema.parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    if (data.id) {
      const { error } = await supabaseAdmin
        .from("real_moments")
        .update({
          image_url: data.image_url,
          caption: data.caption,
          position: data.position,
          is_active: data.is_active,
        })
        .eq("id", data.id);
      if (error) throw new Error(error.message);
      return { ok: true, id: data.id };
    }
    const { data: inserted, error } = await supabaseAdmin
      .from("real_moments")
      .insert({
        image_url: data.image_url,
        caption: data.caption,
        position: data.position,
        is_active: data.is_active,
      })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    return { ok: true, id: inserted.id as string };
  });

export const deleteRealMoment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("real_moments")
      .delete()
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
