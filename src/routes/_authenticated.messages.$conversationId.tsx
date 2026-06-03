import { createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/layout/AppShell";
import { PlaceholderPage } from "@/components/common/PlaceholderPage";
import { useTranslate } from "@/hooks/useTranslate";

export const Route = createFileRoute("/_authenticated/messages/$conversationId")({
  component: ConversationPage,
});

function ConversationPage() {
  const { t } = useTranslate("common");
  const { conversationId } = Route.useParams();
  return (
    <AppShell withSidebar>
      <PlaceholderPage title={t("pages.conversation")} description={`#${conversationId}`} />
    </AppShell>
  );
}
