// Re-uses the singleton from @/lib/supabase so the entire app shares one client.
//
// Why: having two createClient() calls means two independent refresh-token timers.
// Supabase refresh tokens are single-use. When the 1-hour access token expires, both
// clients race; one refreshes successfully, the other uses the now-invalidated token,
// gets a 401, and clears the session from localStorage — silently logging the user out.
//
// The cast preserves the auto-generated Database type (which includes tables like
// hero_gallery_images and real_moments) so all existing call sites stay type-safe.

import { supabase as _supabase } from "@/lib/supabase";
import type { Database } from "./types";
import type { SupabaseClient } from "@supabase/supabase-js";

export const supabase = _supabase as unknown as SupabaseClient<Database>;
