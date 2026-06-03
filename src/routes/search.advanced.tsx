import { createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/layout/AppShell";
import { PlaceholderPage } from "@/components/common/PlaceholderPage";
import { useTranslate } from "@/hooks/useTranslate";

export const Route = createFileRoute("/search/advanced")({
  component: AdvancedSearchPage,
});

function AdvancedSearchPage() {
  const { t } = useTranslate("common");
  return (
    <AppShell>
      <PlaceholderPage
        title={t("pages.advanced_search")}
        description={undefined}
      />
    </AppShell>
  );
}
