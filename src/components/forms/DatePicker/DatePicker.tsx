import { forwardRef, useId } from "react";
import { Calendar } from "lucide-react";
import { format } from "date-fns";

import { cn } from "@/lib/utils";

import type { DatePickerProps } from "./DatePicker.types";

function toInputValue(d?: Date | null): string {
  if (!d) return "";
  return format(d, "yyyy-MM-dd");
}

export const DatePicker = forwardRef<HTMLInputElement, DatePickerProps>(
  (
    {
      value,
      onChange,
      min,
      max,
      disabled,
      name,
      id,
      label,
      hint,
      error,
      required,
      placeholder,
      className,
      containerClassName,
    },
    ref,
  ) => {
    const reactId = useId();
    const inputId = id ?? reactId;
    const describedBy = error
      ? `${inputId}-error`
      : hint
        ? `${inputId}-hint`
        : undefined;
    return (
      <div className={cn("w-full space-y-1.5", containerClassName)}>
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-foreground"
          >
            {label}
            {required && <span className="text-destructive ms-0.5">*</span>}
          </label>
        )}
        <div className="relative">
          <span className="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-3 text-muted-foreground">
            <Calendar className="h-4 w-4" aria-hidden />
          </span>
          <input
            ref={ref}
            id={inputId}
            name={name}
            type="date"
            disabled={disabled}
            placeholder={placeholder}
            value={toInputValue(value)}
            min={min ? toInputValue(min) : undefined}
            max={max ? toInputValue(max) : undefined}
            aria-invalid={error ? "true" : undefined}
            aria-describedby={describedBy}
            aria-required={required || undefined}
            onChange={(e) => {
              const v = e.target.value;
              if (!v) return onChange?.(null);
              const d = new Date(v + "T00:00:00");
              onChange?.(Number.isNaN(d.getTime()) ? null : d);
            }}
            className={cn(
              "h-10 w-full rounded-md border bg-background ps-9 pe-3 text-sm text-foreground",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:border-ring",
              "disabled:cursor-not-allowed disabled:opacity-50",
              error
                ? "border-destructive focus-visible:ring-destructive/40"
                : "border-input",
              className,
            )}
          />
        </div>
        {error ? (
          <p id={`${inputId}-error`} className="text-xs text-destructive">
            {error}
          </p>
        ) : (
          hint && (
            <p id={`${inputId}-hint`} className="text-xs text-muted-foreground">
              {hint}
            </p>
          )
        )}
      </div>
    );
  },
);
DatePicker.displayName = "DatePicker";
