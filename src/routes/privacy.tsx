import { createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/layout/AppShell";
import { PlaceholderPage } from "@/components/common/PlaceholderPage";
import { useTranslate } from "@/hooks/useTranslate";

export const Route = createFileRoute("/privacy")({
  component: PrivacyPage,
});

function PrivacyPage() {
  const { t } = useTranslate("common");
  return (
    <AppShell>
      <PlaceholderPage
        title={t("pages.privacy")}
        description={undefined}
      />
    </AppShell>
  );
}
