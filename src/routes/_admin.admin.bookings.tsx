import { createFileRoute } from "@tanstack/react-router";

import { PlaceholderPage } from "@/components/common/PlaceholderPage";
import { useTranslate } from "@/hooks/useTranslate";

export const Route = createFileRoute("/_admin/admin/bookings")({
  component: AdminBookingsPage,
});

function AdminBookingsPage() {
  const { t } = useTranslate("common");
  return (
    <>
      <PlaceholderPage title={t("pages.admin_bookings")} />
    </>
  );
}
