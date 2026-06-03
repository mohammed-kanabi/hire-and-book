import type { ReactNode } from "react";

export interface FieldBaseProps {
  label?: ReactNode;
  hint?: ReactNode;
  error?: string;
  required?: boolean;
  containerClassName?: string;
}

import type { InputHTMLAttributes, ReactNode } from "react";

export interface InputProps
  extends InputHTMLAttributes<HTMLInputElement>,
    FieldBaseProps {
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}
