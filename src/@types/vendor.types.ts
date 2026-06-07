import type { Database } from "./database.types";

type T = Database["public"]["Tables"];

export type Vendor = T["vendors"]["Row"];
export type VendorInsert = T["vendors"]["Insert"];
export type VendorUpdate = T["vendors"]["Update"];

export type VendorService = T["vendor_services"]["Row"];
export type VendorServiceInsert = T["vendor_services"]["Insert"];

export type VendorPortfolioItem = T["vendor_portfolio"]["Row"];
export type VendorPortfolioInsert = T["vendor_portfolio"]["Insert"];

export type VendorAvailability = T["vendor_availability"]["Row"];

export type Category = T["categories"]["Row"];

export type BusinessType = Vendor["business_type"];
export type VerificationStatus = Vendor["verification_status"];

export type VendorSort = "rating" | "newest" | "name";

export interface VendorFilters {
  query?: string;
  category?: BusinessType | "all";
  city?: string;
  minRating?: number;
  minPrice?: number;
  maxPrice?: number;
  featuredOnly?: boolean;
  hasReviews?: boolean;
  sort?: VendorSort;
  page?: number;
  pageSize?: number;
}

export interface VendorListPage {
  data: Vendor[];
  total: number;
  page: number;
  pageSize: number;
}