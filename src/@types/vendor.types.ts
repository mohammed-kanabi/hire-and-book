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

export type VendorPackage = T["vendor_packages"]["Row"];
export type VendorPackageInsert = T["vendor_packages"]["Insert"];
export type VendorPackageUpdate = T["vendor_packages"]["Update"];

export type WeddingBudget = T["wedding_budgets"]["Row"];
export type WeddingBudgetInsert = T["wedding_budgets"]["Insert"];
export type WeddingBudgetItem = T["wedding_budget_items"]["Row"];
export type WeddingBudgetItemInsert = T["wedding_budget_items"]["Insert"];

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