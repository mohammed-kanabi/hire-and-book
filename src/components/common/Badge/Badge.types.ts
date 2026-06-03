import type { HTMLAttributes, ReactNode } from "react";

export type BadgeVariant =
  | "default"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "muted"
  | "indigo"
  | "pink"
  | "slate";

export type BookingStatus =
  | "requested"
  | "under_discussion"
  | "approved"
  | "payment_pending"
  | "paid"
  | "completed"
  | "rejected"
  | "cancelled"
  /* legacy aliases — kept for backward compat with older data */
  | "pending"
  | "confirmed"
  | "in_progress";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  children?: ReactNode;
}

export interface StatusBadgeProps extends Omit<BadgeProps, "variant"> {
  status: BookingStatus;
}
