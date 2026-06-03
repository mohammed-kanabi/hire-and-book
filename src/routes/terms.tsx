import { createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/layout/AppShell";
import { PlaceholderPage } from "@/components/common/PlaceholderPage";
import { useTranslate } from "@/hooks/useTranslate";

export const Route = createFileRoute("/terms")({
  component: TermsPage,
});

function TermsPage() {
  const { t } = useTranslate("common");
  return (
    <AppShell>
      <PlaceholderPage
        title={t("pages.terms")}
        description={undefined}
      />
    </AppShell>
  );
}
