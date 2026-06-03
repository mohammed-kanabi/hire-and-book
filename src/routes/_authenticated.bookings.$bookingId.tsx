import { createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/layout/AppShell";
import { PlaceholderPage } from "@/components/common/PlaceholderPage";
import { useTranslate } from "@/hooks/useTranslate";

export const Route = createFileRoute("/_authenticated/bookings/$bookingId")({
  component: BookingDetailsPage,
});

function BookingDetailsPage() {
  const { t } = useTranslate("common");
  const { bookingId } = Route.useParams();
  return (
    <AppShell withSidebar>
      <PlaceholderPage title={t("pages.booking_details")} description={`#${bookingId}`} />
    </AppShell>
  );
}
