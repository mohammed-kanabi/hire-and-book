import { forwardRef } from "react";

import { cn } from "@/lib/utils";

import type { CardHeaderProps, CardProps } from "./Card.types";

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ padded = true, hoverable = false, className, children, ...rest }, ref) => (
    <div
      ref={ref}
      className={cn(
        "rounded-xl border border-border bg-card text-card-foreground shadow-sm",
        padded && "p-4 md:p-6",
        hoverable && "transition-shadow hover:shadow-md",
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  ),
);
Card.displayName = "Card";

export function CardHeader({
  title,
  description,
  action,
  className,
  children,
  ...rest
}: CardHeaderProps) {
  return (
    <div
      className={cn(
        "flex items-start justify-between gap-4 border-b border-border pb-3 mb-4",
        className,
      )}
      {...rest}
    >
      <div className="min-w-0">
        {title && (
          <h3 className="text-base font-semibold text-foreground truncate">
            {title}
          </h3>
        )}
        {description && (
          <p className="text-sm text-muted-foreground mt-1">{description}</p>
        )}
        {children}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
