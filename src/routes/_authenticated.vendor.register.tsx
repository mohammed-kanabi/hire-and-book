import { createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/layout/AppShell";
import { PlaceholderPage } from "@/components/common/PlaceholderPage";
import { useTranslate } from "@/hooks/useTranslate";

export const Route = createFileRoute("/_authenticated/vendor/register")({
  component: VendorRegisterPage,
});

function VendorRegisterPage() {
  const { t } = useTranslate("common");
  return (
    <AppShell withSidebar>
      <PlaceholderPage title={t("pages.vendor_registration")} />
    </AppShell>
  );
}
