import { forwardRef, useId } from "react";

import { cn } from "@/lib/utils";

import type { RadioGroupProps } from "./RadioGroup.types";

export const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(
  (
    {
      name,
      value,
      defaultValue,
      onChange,
      options,
      label,
      hint,
      error,
      required,
      orientation = "vertical",
      className,
      containerClassName,
    },
    ref,
  ) => {
    const groupId = useId();
    return (
      <div
        className={cn("w-full space-y-2", containerClassName)}
        role="radiogroup"
        aria-labelledby={label ? `${groupId}-label` : undefined}
        aria-invalid={error ? "true" : undefined}
        aria-required={required || undefined}
        ref={ref}
      >
        {label && (
          <span
            id={`${groupId}-label`}
            className="block text-sm font-medium text-foreground"
          >
            {label}
            {required && <span className="text-destructive ms-0.5">*</span>}
          </span>
        )}
        <div
          className={cn(
            orientation === "vertical" ? "flex flex-col gap-2" : "flex flex-wrap gap-4",
            className,
          )}
        >
          {options.map((opt) => {
            const id = `${groupId}-${opt.value}`;
            const checked = value !== undefined ? value === opt.value : undefined;
            return (
              <label
                key={opt.value}
                htmlFor={id}
                className={cn(
                  "flex items-start gap-2 cursor-pointer select-none",
                  opt.disabled && "opacity-50 cursor-not-allowed",
                )}
              >
                <input
                  id={id}
                  type="radio"
                  name={name}
                  value={opt.value}
                  defaultChecked={defaultValue === opt.value}
                  checked={checked}
                  disabled={opt.disabled}
                  onChange={(e) => onChange?.(e.target.value)}
                  className="mt-0.5 h-4 w-4 border-input text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
                <span className="text-sm">
                  <span className="font-medium text-foreground">{opt.label}</span>
                  {opt.description && (
                    <span className="block text-xs text-muted-foreground">
                      {opt.description}
                    </span>
                  )}
                </span>
              </label>
            );
          })}
        </div>
        {error ? (
          <p className="text-xs text-destructive">{error}</p>
        ) : (
          hint && <p className="text-xs text-muted-foreground">{hint}</p>
        )}
      </div>
    );
  },
);
RadioGroup.displayName = "RadioGroup";
