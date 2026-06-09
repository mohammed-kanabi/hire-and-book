import { Link } from "@tanstack/react-router";
import { GitCompareArrows, X } from "lucide-react";

import { useCompareList } from "@/hooks/useCompareList";

/** Floating bar shown when vendors are queued for side-by-side comparison. */
export function CompareDock() {
  const { ids, clear, remove } = useCompareList();
  if (ids.length === 0) return null;

  return (
    <div
      role="region"
      aria-label="Compare vendors"
      className="fixed inset-x-0 bottom-24 z-30 mx-auto w-full max-w-[420px] px-3"
    >
      <div className="flex items-center justify-between gap-2 rounded-2xl border border-primary/30 bg-card/95 px-3 py-2 shadow-lg backdrop-blur-md">
        <div className="flex min-w-0 items-center gap-2">
          <GitCompareArrows className="h-4 w-4 shrink-0 text-primary" />
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold">
              {ids.length} vendor{ids.length > 1 ? "s" : ""} queued
            </p>
            <div className="mt-0.5 flex flex-wrap gap-1">
              {ids.map((id) => (
                <button
                  key={id}
                  onClick={() => remove(id)}
                  className="inline-flex items-center gap-0.5 rounded-full bg-secondary px-1.5 py-0.5 text-[10px] font-medium"
                  aria-label={`Remove from compare`}
                  type="button"
                >
                  {id.slice(0, 4)}
                  <X className="h-2.5 w-2.5" />
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={clear}
            className="inline-flex h-8 items-center rounded-lg px-2 text-[11px] text-muted-foreground hover:text-foreground"
          >
            Clear
          </button>
          <Link
            to="/compare"
            search={{ ids: ids.join(",") }}
            className="inline-flex h-8 items-center gap-1 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground"
          >
            Compare
          </Link>
        </div>
      </div>
    </div>
  );
}
