import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { adminApi } from "@/features/admin/services/admin.service";
import type {
  BookingStatus,
  Category,
  Payment,
  Profile,
  UserRole,
  Vendor,
  VerificationStatus,
} from "@/@types/database.types";

export const adminKeys = {
  metrics: () => ["admin", "metrics"] as const,
  recent: () => ["admin", "recent"] as const,
  users: (q?: string) => ["admin", "users", q ?? ""] as const,
  vendors: (q?: string) => ["admin", "vendors", q ?? ""] as const,
  pendingVendors: () => ["admin", "vendors", "pending"] as const,
  bookings: (s?: string) => ["admin", "bookings", s ?? "all"] as const,
  booking: (id: string) => ["admin", "booking", id] as const,
  payments: (s?: string) => ["admin", "payments", s ?? "all"] as const,
  categories: () => ["admin", "categories"] as const,
  homepage: () => ["admin", "homepage"] as const,
  settings: () => ["admin", "settings"] as const,
};

/* reads */
export const useAdminMetrics = () =>
  useQuery({ queryKey: adminKeys.metrics(), queryFn: adminApi.metrics });
export const useAdminRecent = (limit = 10) =>
  useQuery({
    queryKey: [...adminKeys.recent(), limit],
    queryFn: () => adminApi.recentActivity(limit),
  });

export const useAdminUsers = (q?: string) =>
  useQuery({ queryKey: adminKeys.users(q), queryFn: () => adminApi.listUsers(q) });

export const useAdminVendors = (q?: string) =>
  useQuery({ queryKey: adminKeys.vendors(q), queryFn: () => adminApi.listVendors(q) });

export const usePendingVendors = () =>
  useQuery({ queryKey: adminKeys.pendingVendors(), queryFn: adminApi.pendingVendors });

export const useAdminBookings = (status?: BookingStatus | "all") =>
  useQuery({
    queryKey: adminKeys.bookings(status),
    queryFn: () => adminApi.listBookings(status),
  });

export const useAdminBooking = (id: string | undefined) =>
  useQuery({
    enabled: !!id,
    queryKey: adminKeys.booking(id ?? ""),
    queryFn: () => adminApi.getBooking(id!),
  });

export const useAdminPayments = (
  status?: "pending_review" | "confirmed" | "rejected" | "all",
) =>
  useQuery({
    queryKey: adminKeys.payments(status),
    queryFn: () => adminApi.listPayments(status),
  });

export const useAdminCategories = () =>
  useQuery({ queryKey: adminKeys.categories(), queryFn: adminApi.listCategories });
export const useAdminHomepage = () =>
  useQuery({ queryKey: adminKeys.homepage(), queryFn: adminApi.listHomepage });
export const useAdminSettings = () =>
  useQuery({ queryKey: adminKeys.settings(), queryFn: adminApi.listSettings });

/* mutations */
const invalidate = (
  qc: ReturnType<typeof useQueryClient>,
  keys: ReadonlyArray<readonly unknown[]>,
) => keys.forEach((k) => qc.invalidateQueries({ queryKey: k }));

export const useSetUserActive = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, is_active }: { id: string; is_active: boolean }) =>
      adminApi.setUserActive(id, is_active),
    onSuccess: () => invalidate(qc, [["admin", "users"], adminKeys.metrics()]),
  });
};

export const useSetUserRole = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, role }: { id: string; role: UserRole }) =>
      adminApi.setUserRole(id, role),
    onSuccess: () => invalidate(qc, [["admin", "users"]]),
  });
};

export const useUpdateUser = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<Profile> }) =>
      adminApi.updateUser(id, patch),
    onSuccess: () => invalidate(qc, [["admin", "users"]]),
  });
};

export const useSetVendorVerification = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: VerificationStatus }) =>
      adminApi.setVendorVerification(id, status),
    onSuccess: () =>
      invalidate(qc, [
        ["admin", "vendors"],
        adminKeys.pendingVendors(),
        adminKeys.metrics(),
      ]),
  });
};

export const useToggleFeatured = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, is_featured }: { id: string; is_featured: boolean }) =>
      adminApi.toggleFeatured(id, is_featured),
    onSuccess: () => invalidate(qc, [["admin", "vendors"]]),
  });
};

export const useUpdateVendor = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<Vendor> }) =>
      adminApi.updateVendor(id, patch),
    onSuccess: () => invalidate(qc, [["admin", "vendors"]]),
  });
};

export const useDeleteVendor = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApi.deleteVendor(id),
    onSuccess: () => invalidate(qc, [["admin", "vendors"]]),
  });
};

export const useSetBookingStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      status,
      note,
    }: {
      id: string;
      status: BookingStatus;
      note?: string;
    }) => adminApi.setBookingStatus(id, status, note),
    onSuccess: (_d, v) =>
      invalidate(qc, [
        ["admin", "bookings"],
        adminKeys.booking(v.id),
        adminKeys.metrics(),
      ]),
  });
};

export const useConfirmPayment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: Payment) => adminApi.confirmPayment(p),
    onSuccess: () =>
      invalidate(qc, [
        ["admin", "payments"],
        ["admin", "bookings"],
        adminKeys.metrics(),
      ]),
  });
};

export const useRejectPayment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ payment, note }: { payment: Payment; note: string }) =>
      adminApi.rejectPayment(payment, note),
    onSuccess: () =>
      invalidate(qc, [
        ["admin", "payments"],
        ["admin", "bookings"],
        adminKeys.metrics(),
      ]),
  });
};

export const useCreateCategory = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { name: string; slug: string; sort_order?: number }) =>
      adminApi.createCategory(input),
    onSuccess: () => invalidate(qc, [adminKeys.categories()]),
  });
};
export const useUpdateCategory = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<Category> }) =>
      adminApi.updateCategory(id, patch),
    onSuccess: () => invalidate(qc, [adminKeys.categories()]),
  });
};
export const useDeleteCategory = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApi.deleteCategory(id),
    onSuccess: () => invalidate(qc, [adminKeys.categories()]),
  });
};

export const useUpsertHomepage = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ key, value }: { key: string; value: unknown }) =>
      adminApi.upsertHomepage(key, value),
    onSuccess: () => invalidate(qc, [adminKeys.homepage()]),
  });
};

export const useUpsertSetting = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ key, value }: { key: string; value: unknown }) =>
      adminApi.upsertSetting(key, value),
    onSuccess: () => invalidate(qc, [adminKeys.settings()]),
  });
};