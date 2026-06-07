import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/@types/database.types";

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL ?? import.meta.env.SUPABASE_URL;
const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ??
  import.meta.env.VITE_SUPABASE_ANON_KEY ??
  import.meta.env.SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  // eslint-disable-next-line no-console
  console.warn(
    "[evently] Supabase URL / publishable key are not set. " +
      "Check VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.",
  );
}

/**
 * Typed Supabase browser client. Safe to import from any component or hook.
 * Auth session is persisted in localStorage and refreshed automatically.
 */
export const supabase = createClient<Database>(
  supabaseUrl ?? "http://localhost",
  supabaseAnonKey ?? "public-anon-key-placeholder",
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      flowType: "pkce",
    },
  },
);
