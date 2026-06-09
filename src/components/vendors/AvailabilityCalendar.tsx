import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Trash2 } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { vendorsApi, vendorKeys } from "@/features/vendors";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Card } from "@/components/common/Card";
import { Button } from "@/components/common/Button";

/** Vendor-side calendar to mark dates as unavailable (blocked). */
export function AvailabilityCalendar({ vendorId }: { vendorId: string }) {
  const qc = useQueryClient();
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  const availQ = useQuery({
    queryKey: vendorKeys.availability(vendorId),
    queryFn: () => vendorsApi.availability(vendorId),
  });

  const byDate = useMemo(() => {
    const map = new Map<string, { id: string; is_available: boolean }>();
    for (const a of availQ.data ?? []) {
      map.set(a.date, { id: a.id, is_available: !!a.is_available });
    }
    return map;
  }, [availQ.data]);

  const setBlocked = useMutation({
    mutationFn: ({ date, blocked }: { date: string; blocked: boolean }) =>
      vendorsApi.setAvailability(vendorId, date, !blocked),
    onSuccess: () => qc.invalidateQueries({ queryKey: vendorKeys.availability(vendorId) }),
    onError: (e) => toast.error(e instanceof Error ? e.message : "Update failed"),
  });

  const removeEntry = useMutation({
    mutationFn: (id: string) => vendorsApi.removeAvailability(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: vendorKeys.availability(vendorId) }),
  });

  const monthName = cursor.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
  const firstDow = cursor.getDay();
  const daysInMonth = new Date(
    cursor.getFullYear(),
    cursor.getMonth() + 1,
    0,
  ).getDate();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDow; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const fmt = (d: number) =>
    `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

  const blockedDates = (availQ.data ?? [])
    .filter((a) => !a.is_available)
    .sort((a, b) => a.date.localeCompare(b.date));

  return (
    <Card className="space-y-4">
      <div>
        <h2 className="text-sm font-semibold">Availability calendar</h2>
        <p className="text-xs text-muted-foreground">
          Tap a date to mark it as blocked. Couples will see your open dates.
        </p>
      </div>

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() =>
            setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))
          }
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-input hover:bg-accent"
          aria-label="Previous month"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <p className="text-sm font-semibold capitalize">{monthName}</p>
        <button
          type="button"
          onClick={() =>
            setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))
          }
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-input hover:bg-accent"
          aria-label="Next month"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {availQ.isLoading ? (
        <div className="flex h-32 items-center justify-center">
          <LoadingSpinner />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
              <div key={i} className="py-1">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {cells.map((d, i) => {
              if (d === null) return <div key={i} />;
              const dateStr = fmt(d);
              const entry = byDate.get(dateStr);
              const isBlocked = entry && !entry.is_available;
              const cellDate = new Date(
                cursor.getFullYear(),
                cursor.getMonth(),
                d,
              );
              const isPast = cellDate < today;
              return (
                <button
                  key={i}
                  type="button"
                  disabled={isPast || setBlocked.isPending}
                  onClick={() =>
                    setBlocked.mutate({ date: dateStr, blocked: !isBlocked })
                  }
                  className={[
                    "aspect-square rounded-lg border text-xs font-medium transition-colors",
                    isPast
                      ? "border-transparent text-muted-foreground/40"
                      : isBlocked
                        ? "border-rose-500/40 bg-rose-500/15 text-rose-700 hover:bg-rose-500/25 dark:text-rose-300"
                        : "border-border bg-background hover:bg-accent",
                  ].join(" ")}
                  aria-label={`${dateStr} ${isBlocked ? "blocked" : "open"}`}
                >
                  {d}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-4 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-sm border border-border bg-background" />
              Open
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-sm border border-rose-500/40 bg-rose-500/15" />
              Blocked
            </span>
          </div>
        </>
      )}

      {blockedDates.length > 0 && (
        <div className="border-t border-border pt-3">
          <p className="mb-2 text-xs font-semibold">Blocked dates ({blockedDates.length})</p>
          <ul className="flex flex-wrap gap-1.5">
            {blockedDates.map((a) => (
              <li
                key={a.id}
                className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/10 px-2.5 py-1 text-xs text-rose-700 dark:text-rose-300"
              >
                {a.date}
                <button
                  type="button"
                  onClick={() => removeEntry.mutate(a.id)}
                  className="opacity-70 hover:opacity-100"
                  aria-label={`Unblock ${a.date}`}
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </li>
            ))}
          </ul>
          <Button
            variant="ghost"
            size="sm"
            className="mt-2"
            onClick={() => {
              blockedDates.forEach((a) => removeEntry.mutate(a.id));
            }}
          >
            Clear all
          </Button>
        </div>
      )}
    </Card>
  );
}
