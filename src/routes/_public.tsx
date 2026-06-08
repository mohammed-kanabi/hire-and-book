import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { supabase } from "@/lib/supabase";

/**
 * Pathless layout for routes that should be hidden from signed-in users
 * (e.g. /auth). Client-only — Supabase session lives in localStorage.
 */
export const Route = createFileRoute("/_public")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getSession();
    if (data.session) {
      throw redirect({ to: "/dashboard" });
    }
  },
  component: () => <Outlet />,
});

