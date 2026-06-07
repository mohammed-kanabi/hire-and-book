import { createFileRoute, redirect } from "@tanstack/react-router";

// Unified profile: /dashboard always redirects to the single /profile screen.
export const Route = createFileRoute("/_authenticated/dashboard")({
  beforeLoad: () => {
    throw redirect({ to: "/profile" });
  },
});
