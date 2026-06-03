import type { ReactNode, TextareaHTMLAttributes } from "react";

export interface FieldBaseProps {
  label?: ReactNode;
  hint?: ReactNode;
  error?: string;
  required?: boolean;
  containerClassName?: string;
}

export interface TextAreaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement>,
    FieldBaseProps {}
