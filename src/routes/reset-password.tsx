import { createFileRoute } from "@tanstack/react-router";

import { ResetPasswordPage } from "@/features/auth";

export const Route = createFileRoute("/reset-password")({
  ssr: false,
  head: () => ({ meta: [{ title: "Reset password — Silav Weddings" }] }),
  component: ResetPasswordPage,
});
