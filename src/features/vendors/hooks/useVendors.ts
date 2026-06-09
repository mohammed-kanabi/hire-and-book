import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { vendorsApi } from "@/features/vendors/services/vendors.service";
import type {
  VendorFilters,
  VendorInsert,
  VendorPortfolioInsert,
  VendorServiceInsert,
  VendorUpdate,
} from "@/@types/vendor.types";
import type { Database } from "@/@types/database.types";

type ServiceUpdate = Database["public"]["Tables"]["vendor_services"]["Update"];

export const vendorKeys = {
  all: ["vendors"] as const,
  lists: () => [...vendorKeys.all, "list"] as const,
  list: (f: VendorFilters) => [...vendorKeys.lists(), f] as const,
  featured: () => [...vendorKeys.all, "featured"] as const,
  detail: (id: string) => [...vendorKeys.all, "detail", id] as const,
  byUser: (uid: string) => [...vendorKeys.all, "by-user", uid] as const,
  services: (id: string) => [...vendorKeys.detail(id), "services"] as const,
  portfolio: (id: string) => [...vendorKeys.detail(id), "portfolio"] as const,
  availability: (id: string) =>
    [...vendorKeys.detail(id), "availability"] as const,
  reviews: (id: string) => [...vendorKeys.detail(id), "reviews"] as const,
  incoming: (id: string) =>
    [...vendorKeys.detail(id), "incoming-bookings"] as const,
};

/* ---------- reads ---------- */

export function useVendorList(filters: VendorFilters) {
  return useQuery({
    queryKey: vendorKeys.list(filters),
    queryFn: () => vendorsApi.list(filters),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
}

export function useFeaturedVendors(limit = 6) {
  return useQuery({
    queryKey: [...vendorKeys.featured(), limit],
    queryFn: () => vendorsApi.featured(limit),
    staleTime: 60_000,
  });
}

export function useVendor(id: string | undefined) {
  return useQuery({
    enabled: !!id,
    queryKey: vendorKeys.detail(id ?? ""),
    queryFn: () => vendorsApi.get(id!),
  });
}

export function useVendorByUser(userId: string | undefined) {
  return useQuery({
    enabled: !!userId,
    queryKey: vendorKeys.byUser(userId ?? ""),
    queryFn: () => vendorsApi.getByUser(userId!),
  });
}

export function useVendorServices(id: string | undefined) {
  return useQuery({
    enabled: !!id,
    queryKey: vendorKeys.services(id ?? ""),
    queryFn: () => vendorsApi.services(id!),
  });
}

export function useVendorPortfolio(id: string | undefined) {
  return useQuery({
    enabled: !!id,
    queryKey: vendorKeys.portfolio(id ?? ""),
    queryFn: () => vendorsApi.portfolio(id!),
  });
}

export function useVendorAvailability(id: string | undefined) {
  return useQuery({
    enabled: !!id,
    queryKey: vendorKeys.availability(id ?? ""),
    queryFn: () => vendorsApi.availability(id!),
  });
}

export function useVendorReviewsPreview(id: string | undefined, limit = 5) {
  return useQuery({
    enabled: !!id,
    queryKey: [...vendorKeys.reviews(id ?? ""), { limit }],
    queryFn: () => vendorsApi.reviews(id!, limit),
  });
}

export function useVendorIncomingBookings(id: string | undefined) {
  return useQuery({
    enabled: !!id,
    queryKey: vendorKeys.incoming(id ?? ""),
    queryFn: () => vendorsApi.incomingBookings(id!),
  });
}

/* ---------- mutations ---------- */

export function useCreateVendor() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: VendorInsert) => vendorsApi.create(payload),
    onSuccess: (vendor) => {
      qc.invalidateQueries({ queryKey: vendorKeys.all });
      qc.invalidateQueries({ queryKey: vendorKeys.byUser(vendor.user_id) });
    },
  });
}

export function useUpdateVendor(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (patch: VendorUpdate) => vendorsApi.update(id, patch),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: vendorKeys.detail(id) });
      qc.invalidateQueries({ queryKey: vendorKeys.lists() });
    },
  });
}

export function useAddService(vendorId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: Omit<VendorServiceInsert, "vendor_id">) =>
      vendorsApi.addService({ ...input, vendor_id: vendorId }),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: vendorKeys.services(vendorId) }),
  });
}

export function useUpdateService(vendorId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: ServiceUpdate }) =>
      vendorsApi.updateService(id, patch),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: vendorKeys.services(vendorId) }),
  });
}

export function useDeleteService(vendorId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => vendorsApi.deleteService(id),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: vendorKeys.services(vendorId) }),
  });
}

export function useAddPortfolioItem(vendorId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: Omit<VendorPortfolioInsert, "vendor_id">) =>
      vendorsApi.addPortfolioItem({ ...input, vendor_id: vendorId }),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: vendorKeys.portfolio(vendorId) }),
  });
}

export function useDeletePortfolioItem(vendorId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => vendorsApi.deletePortfolioItem(id),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: vendorKeys.portfolio(vendorId) }),
  });
}

export function useSetAvailability(vendorId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ date, isAvailable }: { date: string; isAvailable: boolean }) =>
      vendorsApi.setAvailability(vendorId, date, isAvailable),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: vendorKeys.availability(vendorId) }),
  });
}

export function useRemoveAvailability(vendorId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => vendorsApi.removeAvailability(id),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: vendorKeys.availability(vendorId) }),
  });
}