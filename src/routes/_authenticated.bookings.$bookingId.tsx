import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Calendar, Check, Loader2, MapPin, Package as PackageIcon, StickyNote, Trash2 } from "lucide-react";

import { format } from "date-fns";
import { toast } from "sonner";

import { AppShell } from "@/components/layout/AppShell";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

type BookingDetail = {
  id: string;
  event_date: string;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  total_price: number;
  notes: string | null;
  created_at: string;
  vendor_id: string;
  vendors: { business_name: string; city: string | null; address: string | null } | null;
  vendor_services: { name: string; price: number } | null;
  vendor_packages: {
    id: string;
    name: string;
    tier: string;
    price: number;
    currency: string;
    description: string | null;
    features: unknown;
  } | null;
};

const statusTone: Record<BookingDetail["status"], string> = {
  pending: "bg-amber-100 text-amber-700",
  confirmed: "bg-emerald-100 text-emerald-700",
  completed: "bg-primary/10 text-primary",
  cancelled: "bg-muted text-muted-foreground",
};


export const Route = createFileRoute("/_authenticated/bookings/$bookingId")({
  component: BookingDetailsPage,
});

function BookingDetailsPage() {
  const { t } = useTranslation("common");
  const { bookingId } = Route.useParams();

  
  const [booking, setBooking] = useState<BookingDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("bookings")
        .select(
          "id, event_date, status, total_price, notes, created_at, vendor_id, vendors(business_name, city, address), vendor_services(name, price), vendor_packages(id, name, tier, price, currency, description, features)",
        )
        .eq("id", bookingId)
        .maybeSingle();
      setBooking((data as unknown as BookingDetail) ?? null);
      setLoading(false);
    })();
  }, [bookingId]);

  async function cancelBooking() {
    if (!booking) return;
    setBusy(true);
    const { error } = await supabase
      .from("bookings")
      .update({ status: "cancelled" })
      .eq("id", booking.id);
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Booking cancelled");
    setBooking({ ...booking, status: "cancelled" });
  }

  return (
    <AppShell withSidebar>
      <div className="mx-auto w-full max-w-2xl space-y-4 p-4 md:p-6">

        {loading ? (
          <div className="flex justify-center py-16 text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : !booking ? (
          <Card>
            <CardContent className="py-10 text-center text-muted-foreground">
              Booking not found.
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader className="space-y-2">
              <div className="flex items-start justify-between gap-3">
                <CardTitle className="text-xl">
                  {booking.vendors?.business_name ?? "Vendor"}
                </CardTitle>
                <Badge className={statusTone[booking.status]} variant="secondary">
                  {booking.status}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                {booking.vendor_packages
                  ? t("package_booking.summary", {
                      tier: t(`package_booking.tier_${booking.vendor_packages.tier.toLowerCase()}` as never, { defaultValue: booking.vendor_packages.tier }),
                      name: booking.vendor_packages.name,
                    })
                  : booking.vendor_services?.name ?? t("package_booking.custom_request")}
              </p>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                {format(new Date(booking.event_date), "PPPP 'at' p")}
              </div>
              {(booking.vendors?.city || booking.vendors?.address) && (
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  {[booking.vendors?.address, booking.vendors?.city]
                    .filter(Boolean)
                    .join(", ")}
                </div>
              )}
              {booking.vendor_packages && (
                <div className="rounded-xl border border-primary/30 bg-primary/5 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <PackageIcon className="h-4 w-4 text-primary" />
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                          {t("package_booking.tier_package", { tier: t(`package_booking.tier_${booking.vendor_packages.tier.toLowerCase()}` as never, { defaultValue: booking.vendor_packages.tier }) })}
                        </p>
                        <p className="font-semibold">{booking.vendor_packages.name}</p>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-primary">
                      {booking.vendor_packages.currency}{" "}
                      {Number(booking.vendor_packages.price).toLocaleString()}
                    </span>
                  </div>
                  {booking.vendor_packages.description && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      {booking.vendor_packages.description}
                    </p>
                  )}
                  {Array.isArray(booking.vendor_packages.features) &&
                    (booking.vendor_packages.features as string[]).length > 0 && (
                      <ul className="mt-2 space-y-1">
                        {(booking.vendor_packages.features as string[]).map((f, i) => (
                          <li key={i} className="flex items-start gap-1.5 text-xs">
                            <Check className="mt-0.5 h-3 w-3 text-emerald-600" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                </div>
              )}
              {booking.notes && (
                <div className="flex gap-2">
                  <StickyNote className="mt-0.5 h-4 w-4 text-muted-foreground" />
                  <p className="whitespace-pre-wrap">{booking.notes}</p>
                </div>
              )}
              <Separator />
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Total</span>
                <span className="text-base font-semibold">
                  {booking.vendor_packages
                    ? `${booking.vendor_packages.currency} ${Number(booking.total_price).toLocaleString()}`
                    : `$${Number(booking.total_price).toFixed(2)}`}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                <Button asChild variant="outline" size="sm">
                  <Link
                    to="/vendors/$vendorId"
                    params={{ vendorId: booking.vendor_id }}
                  >
                    View vendor
                  </Link>
                </Button>
                {booking.status !== "cancelled" && booking.status !== "completed" && (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={cancelBooking}
                    disabled={busy}
                  >
                    {busy ? (
                      <Loader2 className="mr-1 h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="mr-1 h-4 w-4" />
                    )}
                    Cancel
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
