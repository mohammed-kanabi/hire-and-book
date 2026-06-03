import type { ReactNode } from "react";

export interface RadioOption {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
}

export interface RadioGroupProps {
  name: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  options: RadioOption[];
  label?: ReactNode;
  hint?: ReactNode;
  error?: string;
  required?: boolean;
  orientation?: "vertical" | "horizontal";
  className?: string;
  containerClassName?: string;
}
