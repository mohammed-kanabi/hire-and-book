import type { ReactNode } from "react";

export interface FieldBaseProps {
  label?: ReactNode;
  hint?: ReactNode;
  error?: string;
  required?: boolean;
  containerClassName?: string;
}

import type { SelectHTMLAttributes } from "react";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps
  extends SelectHTMLAttributes<HTMLSelectElement>,
    FieldBaseProps {
  options: SelectOption[];
  placeholder?: string;
}
