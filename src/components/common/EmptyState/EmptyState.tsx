import { Inbox } from "lucide-react";
import { useTranslation } from "react-i18next";

import { cn } from "@/lib/utils";

import type { EmptyStateProps } from "./EmptyState.types";

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  const { t } = useTranslation("common");
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/50 p-8 text-center",
        className,
      )}
    >
      <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Icon className="h-6 w-6" aria-hidden />
      </div>
      <h3 className="text-base font-semibold text-foreground">
        {title ?? t("empty.title")}
      </h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">
        {description ?? t("empty.description")}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
