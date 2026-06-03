import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/@types/database.types";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  // Don't crash SSR — warn loudly so the missing env is obvious.
  // eslint-disable-next-line no-console
  console.warn(
    "[evently] VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are not set. " +
      "Add them to .env.local and restart the dev server.",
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