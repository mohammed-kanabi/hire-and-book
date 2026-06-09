import { createFileRoute } from "@tanstack/react-router";

import { ForgotPasswordPage } from "@/features/auth";

export const Route = createFileRoute("/_public/forgot-password")({
  head: () => ({ meta: [{ title: "Forgot password — Silav Weddings" }] }),
  component: ForgotPasswordPage,
});
