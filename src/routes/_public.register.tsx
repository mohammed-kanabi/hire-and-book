import { createFileRoute } from "@tanstack/react-router";

import { RegisterPage } from "@/features/auth";

export const Route = createFileRoute("/_public/register")({
  head: () => ({ meta: [{ title: "Sign up — Silav Weddings" }] }),
  component: RegisterPage,
});
