import { createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/layout/AppShell";
import { PlaceholderPage } from "@/components/common/PlaceholderPage";
import { useTranslate } from "@/hooks/useTranslate";

export const Route = createFileRoute("/vendors/$vendorId")({
  component: VendorProfilePage,
});

function VendorProfilePage() {
  const { t } = useTranslate("common");
  const { vendorId } = Route.useParams();
  return (
    <AppShell>
      <PlaceholderPage
        title={t("pages.vendor_profile")}
        description={`#${vendorId}`}
      />
    </AppShell>
  );
}
