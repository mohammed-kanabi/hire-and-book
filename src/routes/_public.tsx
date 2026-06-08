import { createFileRoute, Outlet, redirect, useRouter } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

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
  component: PublicLayout,
});

function PublicLayout() {
  const router = useRouter();
  const goBack = () => {
    if (window.history.length > 1) router.history.back();
    else router.navigate({ to: "/" });
  };

  return (
    <>
      <button
        type="button"
        onClick={goBack}
        aria-label="Go back"
        className="fixed left-4 top-4 z-50 inline-flex h-10 w-10 items-center justify-center rounded-full border border-border/60 bg-background/80 text-foreground shadow-sm backdrop-blur-md transition hover:bg-muted"
      >
        <ArrowLeft className="h-5 w-5" />
      </button>
      <Outlet />
    </>
  );
}
