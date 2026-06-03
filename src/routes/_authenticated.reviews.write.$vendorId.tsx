import { createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/layout/AppShell";
import { PlaceholderPage } from "@/components/common/PlaceholderPage";
import { useTranslate } from "@/hooks/useTranslate";

export const Route = createFileRoute("/_authenticated/reviews/write/$vendorId")({
  component: WriteReviewPage,
});

function WriteReviewPage() {
  const { t } = useTranslate("common");
  const { vendorId } = Route.useParams();
  return (
    <AppShell withSidebar>
      <PlaceholderPage title={t("pages.write_review")} description={`#${vendorId}`} />
    </AppShell>
  );
}
