import { createFileRoute } from "@tanstack/react-router";

import { PlaceholderPage } from "@/components/common/PlaceholderPage";
import { useTranslate } from "@/hooks/useTranslate";

export const Route = createFileRoute("/_admin/admin/verification")({
  component: AdminVerificationPage,
});

function AdminVerificationPage() {
  const { t } = useTranslate("common");
  return (
    <>
      <PlaceholderPage title={t("pages.vendor_verification")} />
    </>
  );
}
