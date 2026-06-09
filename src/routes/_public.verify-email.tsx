import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { VerifyEmailPage } from "@/features/auth";

const searchSchema = z.object({
  email: z.string().email().optional(),
});

export const Route = createFileRoute("/_public/verify-email")({
  head: () => ({ meta: [{ title: "Verify email — Silav Weddings" }] }),
  validateSearch: (s) => searchSchema.parse(s),
  component: VerifyEmailRoute,
});

function VerifyEmailRoute() {
  const { email } = Route.useSearch();
  return <VerifyEmailPage email={email} />;
}
