import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CalendarCheck } from "lucide-react";

import { supabase } from "@/lib/supabase";
import { Card } from "@/components/common/Card";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";

export const Route = createFileRoute("/_admin/admin/bookings")({
  component: AdminBookingsPage,
});

type BookingRow = {
  id: string;
  event_date: string;
  status: string;
  total_price: number;
  notes: string | null;
  created_at: string;
  vendors: { business_name: string } | null;
};

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-amber-500/15 text-amber-600",
  confirmed: "bg-emerald-500/15 text-emerald-600",
  cancelled: "bg-destructive/15 text-destructive",
  completed: "bg-primary/15 text-primary",
};

function AdminBookingsPage() {
  const q = useQuery({
    queryKey: ["admin", "bookings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("bookings")
        .select("id, event_date, status, total_price, notes, created_at, vendors(business_name)")
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) throw error;
      return data as unknown as BookingRow[];
    },
  });

  return (
    <div className="space-y-4">
      <header className="flex items-center gap-2">
        <CalendarCheck className="h-5 w-5 text-primary" />
        <h1 className="text-2xl font-bold">Bookings</h1>
        <span className="ml-auto text-sm text-muted-foreground">
          {q.data?.length ?? 0} recent
        </span>
      </header>

      {q.isLoading ? (
        <div className="flex justify-center py-10"><LoadingSpinner /></div>
      ) : q.data?.length === 0 ? (
        <Card className="p-8 text-center text-sm text-muted-foreground">No bookings yet.</Card>
      ) : (
        <div className="space-y-2">
          {q.data?.map((b) => (
            <Card key={b.id} className="flex items-center gap-3 p-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">
                  {b.vendors?.business_name ?? "Vendor"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {new Date(b.event_date).toLocaleString()}
                </p>
              </div>
              <span className="text-sm font-semibold">
                {Number(b.total_price).toLocaleString()}
              </span>
              <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_COLORS[b.status] ?? "bg-muted text-muted-foreground"}`}>
                {b.status}
              </span>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
