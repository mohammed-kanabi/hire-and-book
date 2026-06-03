import type { ReactNode } from "react";

export interface FieldBaseProps {
  label?: ReactNode;
  hint?: ReactNode;
  error?: string;
  required?: boolean;
  containerClassName?: string;
}

import type { TextareaHTMLAttributes } from "react";

export interface TextAreaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement>,
    FieldBaseProps {}
