import { useEffect, useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { CalendarIcon, Loader2 } from "lucide-react";
import { format } from "date-fns";

import { AppShell } from "@/components/layout/AppShell";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { checkRateLimit } from "@/lib/rateLimit";

const searchSchema = z.object({
  vendorId: z.string().optional(),
});

export const Route = createFileRoute("/_authenticated/bookings/new")({
  validateSearch: searchSchema,
  component: BookingsNewPage,
});

type VendorRow = { id: string; business_name: string };
type ServiceRow = { id: string; name: string; price: number; vendor_id: string };

function BookingsNewPage() {
  const { vendorId: initialVendor } = Route.useSearch();
  const navigate = useNavigate();

  const [vendors, setVendors] = useState<VendorRow[]>([]);
  const [services, setServices] = useState<ServiceRow[]>([]);
  const [vendorId, setVendorId] = useState<string>(initialVendor ?? "");
  const [serviceId, setServiceId] = useState<string>("");
  const [date, setDate] = useState<string>("");
  const [time, setTime] = useState<string>("10:00");
  const [notes, setNotes] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const { data } = await supabase
        .from("vendors")
        .select("id, business_name")
        .eq("verification_status", "approved")
        .order("business_name");
      setVendors(data ?? []);
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    if (!vendorId) {
      setServices([]);
      setServiceId("");
      return;
    }
    (async () => {
      const { data } = await supabase
        .from("vendor_services")
        .select("id, name, price, vendor_id")
        .eq("vendor_id", vendorId)
        .order("name");
      setServices(data ?? []);
      setServiceId("");
    })();
  }, [vendorId]);

  const selectedService = useMemo(
    () => services.find((s) => s.id === serviceId),
    [services, serviceId],
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!vendorId || !date) {
      toast.error("Please choose a vendor and date");
      return;
    }
    setSubmitting(true);
    const { data: userRes } = await supabase.auth.getUser();
    const user = userRes.user;
    if (!user) {
      toast.error("You must be signed in");
      setSubmitting(false);
      return;
    }
    if (!(await checkRateLimit("booking_create"))) {
      setSubmitting(false);
      return;
    }
    const eventAt = new Date(`${date}T${time || "10:00"}:00`).toISOString();
    const { data, error } = await supabase
      .from("bookings")
      .insert({
        customer_id: user.id,
        vendor_id: vendorId,
        service_id: serviceId || null,
        event_date: eventAt,
        notes: notes || null,
        total_price: selectedService?.price ?? 0,
      })
      .select("id")
      .single();
    setSubmitting(false);
    if (error) {
      if (error.code === "23505") {
        toast.error("You already have a booking with this vendor at that time.");
      } else {
        toast.error(error.message);
      }
      return;
    }
    toast.success("Booking request sent");
    navigate({ to: "/bookings/$bookingId", params: { bookingId: data.id } });
  }

  return (
    <AppShell withSidebar>
      <div className="mx-auto w-full max-w-2xl space-y-6 p-4 md:p-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">New booking</h1>
          <p className="text-sm text-muted-foreground">
            Request an appointment with a verified vendor.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Booking details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="vendor">Vendor</Label>
                <Select value={vendorId} onValueChange={setVendorId} disabled={loading}>
                  <SelectTrigger id="vendor">
                    <SelectValue placeholder={loading ? "Loading…" : "Select a vendor"} />
                  </SelectTrigger>
                  <SelectContent>
                    {vendors.map((v) => (
                      <SelectItem key={v.id} value={v.id}>
                        {v.business_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="service">Service (optional)</Label>
                <Select
                  value={serviceId}
                  onValueChange={setServiceId}
                  disabled={!vendorId || services.length === 0}
                >
                  <SelectTrigger id="service">
                    <SelectValue
                      placeholder={
                        !vendorId
                          ? "Choose a vendor first"
                          : services.length === 0
                          ? "No services listed"
                          : "Select a service"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {services.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name} — ${Number(s.price).toFixed(2)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="date">
                    <CalendarIcon className="mr-1 inline h-4 w-4" />
                    Date
                  </Label>
                  <Input
                    id="date"
                    type="date"
                    value={date}
                    min={format(new Date(), "yyyy-MM-dd")}
                    onChange={(e) => setDate(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="time">Time</Label>
                  <Input
                    id="time"
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  rows={4}
                  placeholder="Anything the vendor should know?"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => navigate({ to: "/bookings" })}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Send request
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
