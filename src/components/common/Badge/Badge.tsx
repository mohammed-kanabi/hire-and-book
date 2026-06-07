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
  success: "bg-success/15 text-success",
  warning: "bg-warning/15 text-warning",
  danger: "bg-destructive/15 text-destructive",
  info: "bg-info/15 text-info",
  muted: "bg-muted text-muted-foreground",
  indigo: "bg-primary/15 text-primary",
  pink: "bg-rose/15 text-rose",
  slate: "bg-muted text-muted-foreground",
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
  requested: "slate",
  under_discussion: "info",
  approved: "indigo",
  payment_pending: "warning",
  paid: "success",
  completed: "success",
  rejected: "danger",
  cancelled: "slate",
  /* legacy aliases */
  pending: "warning",
  confirmed: "info",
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
