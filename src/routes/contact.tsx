import { createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/layout/AppShell";
import { PlaceholderPage } from "@/components/common/PlaceholderPage";
import { useTranslate } from "@/hooks/useTranslate";

export const Route = createFileRoute("/contact")({
  component: ContactPage,
});

function ContactPage() {
  const { t } = useTranslate("common");
  return (
    <AppShell>
      <PlaceholderPage
        title={t("pages.contact")}
        description={undefined}
      />
    </AppShell>
  );
}
