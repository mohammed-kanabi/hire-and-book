import type { ComponentType, ReactNode } from "react";
import type { LucideProps } from "lucide-react";

export interface EmptyStateProps {
  icon?: ComponentType<LucideProps>;
  title?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}
