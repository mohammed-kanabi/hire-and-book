import { createFileRoute } from "@tanstack/react-router";

import { PlaceholderPage } from "@/components/common/PlaceholderPage";
import { useTranslate } from "@/hooks/useTranslate";

export const Route = createFileRoute("/_admin/admin/users")({
  component: AdminUsersPage,
});

function AdminUsersPage() {
  const { t } = useTranslate("common");
  return (
    <>
      <PlaceholderPage title={t("pages.admin_users")} />
    </>
  );
}
