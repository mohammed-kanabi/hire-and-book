import { z } from "zod";

/** Shared Zod schemas for forms across domains. Keep them serializable. */

export const BUSINESS_TYPES = [
  "catering",
  "photography",
  "decoration",
  "venue",
  "entertainment",
  "other",
] as const;

export const vendorBusinessSchema = z.object({
  business_name: z.string().trim().min(2).max(120),
  business_type: z.enum(BUSINESS_TYPES),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  address: z.string().trim().max(255).optional().or(z.literal("")),
  city: z.string().trim().max(120).optional().or(z.literal("")),
  state: z.string().trim().max(120).optional().or(z.literal("")),
  country: z.string().trim().max(120).optional().or(z.literal("")),
  postal_code: z.string().trim().max(20).optional().or(z.literal("")),
  website: z
    .string()
    .trim()
    .url()
    .optional()
    .or(z.literal("")),
});
export type VendorBusinessForm = z.infer<typeof vendorBusinessSchema>;

export const vendorServiceSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(1000).optional().or(z.literal("")),
  price: z.coerce.number().min(0).max(1_000_000),
  duration: z.string().trim().max(60).optional().or(z.literal("")),
});
export type VendorServiceForm = z.infer<typeof vendorServiceSchema>;

export const vendorPortfolioItemSchema = z.object({
  image_url: z.string().url(),
  caption: z.string().trim().max(200).optional().or(z.literal("")),
});
export type VendorPortfolioItemForm = z.infer<typeof vendorPortfolioItemSchema>;

export const vendorAvailabilitySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  is_available: z.boolean().default(true),
});
export type VendorAvailabilityForm = z.infer<typeof vendorAvailabilitySchema>;