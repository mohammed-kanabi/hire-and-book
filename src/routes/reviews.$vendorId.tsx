import { createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/layout/AppShell";
import { PlaceholderPage } from "@/components/common/PlaceholderPage";
import { useTranslate } from "@/hooks/useTranslate";

export const Route = createFileRoute("/reviews/$vendorId")({
  component: ReviewsPage,
});

function ReviewsPage() {
  const { t } = useTranslate("common");
  const { vendorId } = Route.useParams();
  return (
    <AppShell>
      <PlaceholderPage title={t("pages.reviews")} description={`#${vendorId}`} />
    </AppShell>
  );
}
