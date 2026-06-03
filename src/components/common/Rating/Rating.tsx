import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

import type { RatingProps } from "./Rating.types";

const STAR_SIZE = { sm: "h-3.5 w-3.5", md: "h-4 w-4", lg: "h-6 w-6" } as const;

export function Rating({
  value,
  max = 5,
  size = "md",
  readOnly = true,
  showValue = false,
  count,
  onChange,
  className,
  label,
}: RatingProps) {
  const stars = Array.from({ length: max }, (_, i) => i + 1);
  const rounded = Math.round(value * 2) / 2;
  return (
    <span
      className={cn("inline-flex items-center gap-1", className)}
      role={readOnly ? "img" : "radiogroup"}
      aria-label={label ?? `Rating ${value} of ${max}`}
    >
      <span className="inline-flex">
        {stars.map((s) => {
          const filled = s <= Math.floor(rounded);
          const half = !filled && s - 0.5 === rounded;
          const StarIcon = (
            <Star
              className={cn(
                STAR_SIZE[size],
                filled || half ? "text-amber-400" : "text-muted-foreground/40",
                filled && "fill-amber-400",
              )}
              aria-hidden
            />
          );
          if (readOnly) {
            return <span key={s}>{StarIcon}</span>;
          }
          return (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={s === Math.round(value)}
              aria-label={`${s} ${s === 1 ? "star" : "stars"}`}
              onClick={() => onChange?.(s)}
              className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
            >
              {StarIcon}
            </button>
          );
        })}
      </span>
      {showValue && (
        <span className="text-sm text-muted-foreground tabular-nums">
          {value.toFixed(1)}
          {typeof count === "number" && (
            <span className="ms-1">({count})</span>
          )}
        </span>
      )}
    </span>
  );
}
