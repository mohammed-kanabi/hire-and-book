import { toast as sonner } from "sonner";

import type { ToastOptions } from "./Toast.types";

export const toast = {
  success(message: string, opts?: ToastOptions) {
    return sonner.success(message, opts);
  },
  error(message: string, opts?: ToastOptions) {
    return sonner.error(message, opts);
  },
  info(message: string, opts?: ToastOptions) {
    return sonner(message, opts);
  },
  warning(message: string, opts?: ToastOptions) {
    return sonner.warning(message, opts);
  },
  message(message: string, opts?: ToastOptions) {
    return sonner(message, opts);
  },
  dismiss(id?: string | number) {
    return sonner.dismiss(id);
  },
};
