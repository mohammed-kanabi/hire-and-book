import { forwardRef, useId } from "react";

import { cn } from "@/lib/utils";

import type { CheckboxProps } from "./Checkbox.types";

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  (
    { label, description, error, id, className, containerClassName, ...rest },
    ref,
  ) => {
    const reactId = useId();
    const inputId = id ?? reactId;
    return (
      <div className={cn("w-full", containerClassName)}>
        <label
          htmlFor={inputId}
          className="flex items-start gap-2 cursor-pointer select-none"
        >
          <input
            ref={ref}
            id={inputId}
            type="checkbox"
            aria-invalid={error ? "true" : undefined}
            className={cn(
              "mt-0.5 h-4 w-4 shrink-0 rounded border-input text-primary",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              "disabled:cursor-not-allowed disabled:opacity-50",
              error && "border-destructive",
              className,
            )}
            {...rest}
          />
          {(label || description) && (
            <span className="text-sm">
              {label && <span className="font-medium text-foreground">{label}</span>}
              {description && (
                <span className="block text-xs text-muted-foreground">
                  {description}
                </span>
              )}
            </span>
          )}
        </label>
        {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
      </div>
    );
  },
);
Checkbox.displayName = "Checkbox";
