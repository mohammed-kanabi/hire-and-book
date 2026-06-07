import { createFileRoute } from "@tanstack/react-router";

import { PlaceholderPage } from "@/components/common/PlaceholderPage";
import { useTranslate } from "@/hooks/useTranslate";

export const Route = createFileRoute("/_admin/admin/payments")({
  component: AdminPaymentsPage,
});

function AdminPaymentsPage() {
  const { t } = useTranslate("common");
  return (
    <>
      <PlaceholderPage title={t("pages.admin_payments")} />
    </>
  );
}
