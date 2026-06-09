import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Calendar, Plus, Loader2, Inbox } from "lucide-react";
import { format } from "date-fns";
import { useTranslation } from "react-i18next";

import { AppShell } from "@/components/layout/AppShell";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type BookingRow = {
  id: string;
  event_date: string;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  total_price: number;
  notes: string | null;
  vendors: { business_name: string } | null;
  vendor_services: { name: string } | null;
};

const statusTone: Record<BookingRow["status"], string> = {
  pending: "bg-amber-100 text-amber-700",
  confirmed: "bg-emerald-100 text-emerald-700",
  completed: "bg-primary/10 text-primary",
  cancelled: "bg-muted text-muted-foreground",
};

export const Route = createFileRoute("/_authenticated/bookings/")({
  component: BookingsPage,
});

function BookingsPage() {
  const { t } = useTranslation("common");
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data: userRes } = await supabase.auth.getUser();
      const uid = userRes.user?.id;
      if (!uid) {
        setLoading(false);
        return;
      }
      const { data } = await supabase
        .from("bookings")
        .select(
          "id, event_date, status, total_price, notes, vendors(business_name), vendor_services(name)",
        )
        .eq("customer_id", uid)
        .order("event_date", { ascending: false });
      setBookings((data as unknown as BookingRow[]) ?? []);
      setLoading(false);
    })();
  }, []);

  return (
    <AppShell withSidebar>
      <div className="mx-auto w-full max-w-3xl space-y-5 p-4 md:p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{t("bookings_list.title")}</h1>
            <p className="text-sm text-muted-foreground">
              {t("bookings_list.subtitle")}
            </p>
          </div>
          <Button asChild size="sm">
            <Link to="/bookings/new">
              <Plus className="mr-1 h-4 w-4" />
              {t("bookings_list.new")}
            </Link>
          </Button>
        </div>

        {loading ? (
          <div className="flex justify-center py-16 text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : bookings.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
              <div className="rounded-full bg-muted p-3">
                <Inbox className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <p className="font-medium">{t("bookings_list.empty_title")}</p>
                <p className="text-sm text-muted-foreground">
                  {t("bookings_list.empty_desc")}
                </p>
              </div>
              <Button asChild>
                <Link to="/bookings/new">{t("bookings_list.start_booking")}</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {bookings.map((b) => (
              <Link
                key={b.id}
                to="/bookings/$bookingId"
                params={{ bookingId: b.id }}
                className="block"
              >
                <Card className="transition hover:shadow-md">
                  <CardContent className="flex items-start justify-between gap-3 p-4">
                    <div className="min-w-0 space-y-1">
                      <p className="truncate font-semibold">
                        {b.vendors?.business_name ?? t("bookings_list.fallback_vendor")}
                      </p>
                      <p className="truncate text-sm text-muted-foreground">
                        {b.vendor_services?.name ?? t("bookings_list.custom_request")}
                      </p>
                      <p className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Calendar className="h-3.5 w-3.5" />
                        {format(new Date(b.event_date), "PPP p")}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <Badge className={statusTone[b.status]} variant="secondary">
                        {t(`status.${b.status}`)}
                      </Badge>
                      {b.total_price > 0 && (
                        <span className="text-sm font-medium">
                          ${Number(b.total_price).toFixed(2)}
                        </span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
