import { createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/layout/AppShell";
import { PlaceholderPage } from "@/components/common/PlaceholderPage";
import { useTranslate } from "@/hooks/useTranslate";

export const Route = createFileRoute("/_authenticated/vendor/manage")({
  component: VendorManagePage,
});

function VendorManagePage() {
  const { t } = useTranslate("common");
  return (
    <AppShell withSidebar>
      <PlaceholderPage title={t("pages.vendor_management")} />
    </AppShell>
  );
}
