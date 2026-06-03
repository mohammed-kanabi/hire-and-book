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
  danger: "bg-red-500/15 text-red-700 dark:text-red-300",
  info: "bg-blue-500/15 text-blue-700 dark:text-blue-300",
  muted: "bg-muted text-muted-foreground",
  indigo: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300",
  pink: "bg-pink-500/15 text-pink-700 dark:text-pink-300",
  slate: "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200",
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
