import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CalendarCheck, Clock, CheckCircle2, XCircle, CalendarDays } from "lucide-react";

import { supabase } from "@/lib/supabase";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { cn } from "@/lib/utils";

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

type Tone = "primary" | "emerald" | "amber" | "rose";
const TONES: Record<Tone, string> = {
  primary: "bg-primary/12 text-primary",
  emerald: "bg-emerald-500/12 text-emerald-600",
  amber: "bg-amber-500/15 text-amber-600",
  rose: "bg-rose-500/12 text-rose-600",
};

const STATUS_META: Record<string, { pill: string; dot: string }> = {
  pending:   { pill: "bg-amber-500/12 text-amber-600 border-amber-500/20",   dot: "bg-amber-500" },
  confirmed: { pill: "bg-emerald-500/12 text-emerald-600 border-emerald-500/20", dot: "bg-emerald-500" },
  completed: { pill: "bg-primary/12 text-primary border-primary/20",         dot: "bg-primary" },
  cancelled: { pill: "bg-rose-500/12 text-rose-600 border-rose-500/20",      dot: "bg-rose-500" },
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

  const rows = q.data ?? [];
  const byStatus = rows.reduce((acc, b) => {
    acc[b.status] = (acc[b.status] ?? 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const stats: { label: string; value: number; tone: Tone; icon: React.ReactNode }[] = [
    { label: "Total bookings", value: rows.length,             tone: "primary", icon: <CalendarCheck className="h-5 w-5" /> },
    { label: "Confirmed",      value: byStatus.confirmed ?? 0, tone: "emerald", icon: <CheckCircle2  className="h-5 w-5" /> },
    { label: "Pending",        value: byStatus.pending   ?? 0, tone: "amber",   icon: <Clock         className="h-5 w-5" /> },
    { label: "Cancelled",      value: byStatus.cancelled ?? 0, tone: "rose",    icon: <XCircle       className="h-5 w-5" /> },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6">

      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-brand p-6 text-primary-foreground shadow-lg shadow-primary/20 sm:p-8">
        <div className="pointer-events-none absolute -end-12 -top-14 h-44 w-44 rounded-full bg-white/15 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-12 start-1/3 h-36 w-36 rounded-full bg-fuchsia-300/25 blur-2xl" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-overlay [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:20px_20px]" />
        <div className="relative flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest opacity-75">Reservations</p>
            <h1 className="mt-1 text-2xl font-bold sm:text-3xl">Bookings</h1>
            <p className="mt-1.5 text-sm opacity-80">All booking requests and confirmed events.</p>
          </div>
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/20">
            <CalendarDays className="h-6 w-6" />
          </span>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-3xl border border-border/60 bg-card p-5 shadow-sm">
            <span className={cn("flex h-11 w-11 items-center justify-center rounded-2xl", TONES[s.tone])}>
              {s.icon}
            </span>
            <p className="mt-4 text-3xl font-bold leading-none">{s.value}</p>
            <p className="mt-1.5 text-xs font-medium text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {/* List */}
      {q.isLoading ? (
        <div className="flex justify-center py-10"><LoadingSpinner /></div>
      ) : rows.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border/60 bg-muted/20 py-16 text-center">
          <CalendarCheck className="mx-auto h-8 w-8 text-muted-foreground/40" />
          <p className="mt-3 text-sm text-muted-foreground">No bookings yet.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-border/60 bg-card shadow-sm">
          {rows.map((b, i) => {
            const meta = STATUS_META[b.status] ?? { pill: "bg-muted text-muted-foreground border-border", dot: "bg-muted-foreground" };
            return (
              <div
                key={b.id}
                className={cn(
                  "flex items-center gap-3 px-4 py-3.5 transition hover:bg-muted/30",
                  i !== 0 && "border-t border-border/50",
                )}
              >
                <span className={cn("h-2 w-2 shrink-0 rounded-full", meta.dot)} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{b.vendors?.business_name ?? "Vendor"}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(b.event_date).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })}
                  </p>
                </div>
                <span className={cn("rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize", meta.pill)}>
                  {b.status}
                </span>
                <span className="text-sm font-semibold tabular-nums">
                  ${Number(b.total_price).toLocaleString()}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
