import type { ReactNode } from "react";

export interface FieldBaseProps {
  label?: ReactNode;
  hint?: ReactNode;
  error?: string;
  required?: boolean;
  containerClassName?: string;
}

export interface DatePickerProps extends FieldBaseProps {
  value?: Date | null;
  onChange?: (date: Date | null) => void;
  min?: Date;
  max?: Date;
  disabled?: boolean;
  name?: string;
  id?: string;
  placeholder?: string;
  className?: string;
}
