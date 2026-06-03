export interface RatingProps {
  value: number;
  max?: number;
  size?: "sm" | "md" | "lg";
  readOnly?: boolean;
  showValue?: boolean;
  count?: number;
  onChange?: (value: number) => void;
  className?: string;
  label?: string;
}
