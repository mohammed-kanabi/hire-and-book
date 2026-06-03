import { Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";

import type { LoadingSpinnerProps, LoadingSpinnerSize } from "./LoadingSpinner.types";

const SIZE_CLASSES: Record<LoadingSpinnerSize, string> = {
  sm: "h-4 w-4",
  md: "h-6 w-6",
  lg: "h-10 w-10",
};

export function LoadingSpinner({
  size = "md",
  label,
  className,
  fullScreen = false,
}: LoadingSpinnerProps) {
  const content = (
    <span
      role="status"
      aria-live="polite"
      className={cn("inline-flex items-center gap-2 text-muted-foreground", className)}
    >
      <Loader2 className={cn("animate-spin", SIZE_CLASSES[size])} aria-hidden />
      {label && <span className="text-sm">{label}</span>}
      {!label && <span className="sr-only">Loading</span>}
    </span>
  );
  if (fullScreen) {
    return (
      <div className="flex min-h-[40vh] w-full items-center justify-center">
        {content}
      </div>
    );
  }
  return content;
}
