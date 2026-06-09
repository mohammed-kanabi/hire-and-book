import { createFileRoute } from "@tanstack/react-router";

import { LoginPage } from "@/features/auth";

export const Route = createFileRoute("/_public/login")({
  head: () => ({ meta: [{ title: "Sign in — Silav Weddings" }] }),
  component: LoginPage,
});
