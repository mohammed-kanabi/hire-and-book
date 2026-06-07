// Re-export the canonical Supabase client so the whole app shares one instance
// and uses the correct publishable key from env.
export { supabase } from "@/integrations/supabase/client";
