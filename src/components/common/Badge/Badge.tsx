import { useTranslation } from "react-i18next";

import { cn } from "@/lib/utils";

import type {
  BadgeProps,
  BadgeVariant,
  BookingStatus,
  StatusBadgeProps,
} from "./Badge.types";

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  default: "bg-primary/10 text-primary",
  success: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  warning: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  danger: "bg-destructive/15 text-destructive",
  info: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
  muted: "bg-muted text-muted-foreground",
};

export function Badge({
  variant = "default",
  className,
  children,
  ...rest
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        VARIANT_CLASSES[variant],
        className,
      )}
      {...rest}
    >
      {children}
    </span>
  );
}

const STATUS_VARIANT: Record<BookingStatus, BadgeVariant> = {
  pending: "warning",
  confirmed: "info",
  completed: "success",
  cancelled: "muted",
  rejected: "danger",
  in_progress: "info",
};

export function StatusBadge({ status, className, ...rest }: StatusBadgeProps) {
  const { t } = useTranslation("common");
  return (
    <Badge variant={STATUS_VARIANT[status]} className={className} {...rest}>
      {t(`status.${status}`)}
    </Badge>
  );
}
