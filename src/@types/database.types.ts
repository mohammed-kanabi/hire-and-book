/**
 * Silav — Supabase Database types.
 *
 * This file is hand-written to match the Step 1 schema so the strict TS build
 * is green from day one. To regenerate from the live database (recommended
 * after every schema change), install the Supabase CLI and run:
 *
 *   npx supabase gen types typescript \
 *     --project-id <YOUR-PROJECT-REF> \
 *     --schema public > src/@types/database.types.ts
 *
 * Replace this file's contents with the generated output. The shape below
 * mirrors what the CLI generates, so call sites won't need to change.
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = "customer" | "vendor" | "admin";
export type BusinessType =
  | "catering"
  | "photography"
  | "decoration"
  | "venue"
  | "entertainment"
  | "other";
export type VerificationStatus = "pending" | "approved" | "rejected";
export type BookingStatus =
  | "requested"
  | "under_discussion"
  | "approved"
  | "payment_pending"
  | "paid"
  | "completed"
  | "rejected"
  | "cancelled";
export type PaymentStatus = "pending_review" | "confirmed" | "rejected";
export type InvoiceStatus = "unpaid" | "paid" | "cancelled";
export type ConversationType = "admin" | "vendor";
export type MessageType = "text" | "image" | "file";

type Timestamps = {
  created_at: string;
  updated_at: string;
};

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Timestamps & {
          id: string;
          first_name: string | null;
          last_name: string | null;
          email: string | null;
          phone: string | null;
          avatar_url: string | null;
          cover_url: string | null;
          bio: string | null;
          role: UserRole;
          city: string | null;
          state: string | null;
          country: string | null;
          is_verified: boolean;
          is_active: boolean;
        };
        Insert: Partial<Timestamps> & {
          id: string;
          first_name?: string | null;
          last_name?: string | null;
          email?: string | null;
          phone?: string | null;
          avatar_url?: string | null;
          cover_url?: string | null;
          bio?: string | null;
          role?: UserRole;
          city?: string | null;
          state?: string | null;
          country?: string | null;
          is_verified?: boolean;
          is_active?: boolean;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
        Relationships: [];
      };
      vendors: {
        Row: Timestamps & {
          id: string;
          user_id: string;
          business_name: string;
          business_type: BusinessType;
          description: string | null;
          address: string | null;
          city: string | null;
          state: string | null;
          country: string | null;
          postal_code: string | null;
          website: string | null;
          cover_image_url: string | null;
          verification_status: VerificationStatus;
          rating: number;
          total_reviews: number;
          is_featured: boolean;
        };
        Insert: Partial<Timestamps> & {
          id?: string;
          user_id: string;
          business_name: string;
          business_type?: BusinessType;
          description?: string | null;
          address?: string | null;
          city?: string | null;
          state?: string | null;
          country?: string | null;
          postal_code?: string | null;
          website?: string | null;
          cover_image_url?: string | null;
          verification_status?: VerificationStatus;
          rating?: number;
          total_reviews?: number;
          is_featured?: boolean;
        };
        Update: Partial<Database["public"]["Tables"]["vendors"]["Insert"]>;
        Relationships: [];
      };
      vendor_services: {
        Row: Timestamps & {
          id: string;
          vendor_id: string;
          name: string;
          description: string | null;
          price: number;
          duration: string | null;
        };
        Insert: Partial<Timestamps> & {
          id?: string;
          vendor_id: string;
          name: string;
          description?: string | null;
          price?: number;
          duration?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["vendor_services"]["Insert"]>;
        Relationships: [];
      };
      vendor_portfolio: {
        Row: Timestamps & {
          id: string;
          vendor_id: string;
          image_url: string;
          caption: string | null;
        };
        Insert: Partial<Timestamps> & {
          id?: string;
          vendor_id: string;
          image_url: string;
          caption?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["vendor_portfolio"]["Insert"]>;
        Relationships: [];
      };
      vendor_availability: {
        Row: Timestamps & {
          id: string;
          vendor_id: string;
          date: string;
          is_available: boolean;
        };
        Insert: Partial<Timestamps> & {
          id?: string;
          vendor_id: string;
          date: string;
          is_available?: boolean;
        };
        Update: Partial<Database["public"]["Tables"]["vendor_availability"]["Insert"]>;
        Relationships: [];
      };
      vendor_packages: {
        Row: Timestamps & {
          id: string;
          vendor_id: string;
          tier: "basic" | "standard" | "premium";
          name: string;
          description: string | null;
          price: number;
          currency: string;
          features: unknown;
          is_active: boolean;
          sort_order: number;
        };
        Insert: Partial<Timestamps> & {
          id?: string;
          vendor_id: string;
          tier: "basic" | "standard" | "premium";
          name: string;
          description?: string | null;
          price: number;
          currency?: string;
          features?: unknown;
          is_active?: boolean;
          sort_order?: number;
        };
        Update: Partial<Database["public"]["Tables"]["vendor_packages"]["Insert"]>;
        Relationships: [];
      };
      wedding_budgets: {
        Row: Timestamps & {
          id: string;
          user_id: string;
          total_budget: number;
          currency: string;
          wedding_date: string | null;
          notes: string | null;
        };
        Insert: Partial<Timestamps> & {
          id?: string;
          user_id: string;
          total_budget?: number;
          currency?: string;
          wedding_date?: string | null;
          notes?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["wedding_budgets"]["Insert"]>;
        Relationships: [];
      };
      wedding_budget_items: {
        Row: Timestamps & {
          id: string;
          budget_id: string;
          user_id: string;
          category: string;
          vendor_id: string | null;
          label: string;
          estimated_cost: number;
          paid_amount: number;
          is_paid: boolean;
          notes: string | null;
        };
        Insert: Partial<Timestamps> & {
          id?: string;
          budget_id: string;
          user_id: string;
          category: string;
          vendor_id?: string | null;
          label: string;
          estimated_cost?: number;
          paid_amount?: number;
          is_paid?: boolean;
          notes?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["wedding_budget_items"]["Insert"]>;
        Relationships: [];
      };
      bookings: {
        Row: Timestamps & {
          id: string;
          user_id: string;
          vendor_id: string;
          service_type: string | null;
          booking_date: string;
          booking_time: string | null;
          total_amount: number;
          deposit_amount: number;
          status: BookingStatus;
          notes: string | null;
        };
        Insert: Partial<Timestamps> & {
          id?: string;
          user_id: string;
          vendor_id: string;
          service_type?: string | null;
          booking_date: string;
          booking_time?: string | null;
          total_amount?: number;
          deposit_amount?: number;
          status?: BookingStatus;
          notes?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["bookings"]["Insert"]>;
        Relationships: [];
      };
      payments: {
        Row: Timestamps & {
          id: string;
          booking_id: string;
          user_id: string;
          amount: number;
          receipt_url: string | null;
          status: PaymentStatus;
          confirmed_by: string | null;
          confirmed_at: string | null;
          note: string | null;
        };
        Insert: Partial<Timestamps> & {
          id?: string;
          booking_id: string;
          user_id: string;
          amount: number;
          receipt_url?: string | null;
          status?: PaymentStatus;
          confirmed_by?: string | null;
          confirmed_at?: string | null;
          note?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["payments"]["Insert"]>;
        Relationships: [];
      };
      invoices: {
        Row: Timestamps & {
          id: string;
          booking_id: string;
          invoice_number: string;
          amount: number;
          total: number;
          issued_at: string;
          status: InvoiceStatus;
        };
        Insert: Partial<Timestamps> & {
          id?: string;
          booking_id: string;
          invoice_number: string;
          amount: number;
          total: number;
          issued_at?: string;
          status?: InvoiceStatus;
        };
        Update: Partial<Database["public"]["Tables"]["invoices"]["Insert"]>;
        Relationships: [];
      };
      reviews: {
        Row: Timestamps & {
          id: string;
          vendor_id: string;
          user_id: string;
          booking_id: string;
          rating: number;
          title: string | null;
          content: string | null;
          is_verified: boolean;
          helpful_count: number;
        };
        Insert: Partial<Timestamps> & {
          id?: string;
          vendor_id: string;
          user_id: string;
          booking_id: string;
          rating: number;
          title?: string | null;
          content?: string | null;
          is_verified?: boolean;
          helpful_count?: number;
        };
        Update: Partial<Database["public"]["Tables"]["reviews"]["Insert"]>;
        Relationships: [];
      };
      review_photos: {
        Row: Timestamps & {
          id: string;
          review_id: string;
          photo_url: string;
        };
        Insert: Partial<Timestamps> & {
          id?: string;
          review_id: string;
          photo_url: string;
        };
        Update: Partial<Database["public"]["Tables"]["review_photos"]["Insert"]>;
        Relationships: [];
      };
      review_replies: {
        Row: Timestamps & {
          id: string;
          review_id: string;
          vendor_id: string;
          content: string;
        };
        Insert: Partial<Timestamps> & {
          id?: string;
          review_id: string;
          vendor_id: string;
          content: string;
        };
        Update: Partial<Database["public"]["Tables"]["review_replies"]["Insert"]>;
        Relationships: [];
      };
      conversations: {
        Row: Timestamps & {
          id: string;
          type: ConversationType;
          participant_one: string;
          participant_two: string;
          booking_id: string | null;
          last_message: string | null;
          last_message_at: string | null;
        };
        Insert: Partial<Timestamps> & {
          id?: string;
          type: ConversationType;
          participant_one: string;
          participant_two: string;
          booking_id?: string | null;
          last_message?: string | null;
          last_message_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["conversations"]["Insert"]>;
        Relationships: [];
      };
      messages: {
        Row: Timestamps & {
          id: string;
          conversation_id: string;
          sender_id: string;
          content: string | null;
          message_type: MessageType;
          is_read: boolean;
        };
        Insert: Partial<Timestamps> & {
          id?: string;
          conversation_id: string;
          sender_id: string;
          content?: string | null;
          message_type?: MessageType;
          is_read?: boolean;
        };
        Update: Partial<Database["public"]["Tables"]["messages"]["Insert"]>;
        Relationships: [];
      };
      message_attachments: {
        Row: Timestamps & {
          id: string;
          message_id: string;
          file_url: string;
          file_name: string | null;
          file_type: string | null;
          file_size: number | null;
        };
        Insert: Partial<Timestamps> & {
          id?: string;
          message_id: string;
          file_url: string;
          file_name?: string | null;
          file_type?: string | null;
          file_size?: number | null;
        };
        Update: Partial<Database["public"]["Tables"]["message_attachments"]["Insert"]>;
        Relationships: [];
      };
      notifications: {
        Row: Timestamps & {
          id: string;
          user_id: string;
          type: string;
          title: string;
          body: string | null;
          link: string | null;
          is_read: boolean;
        };
        Insert: Partial<Timestamps> & {
          id?: string;
          user_id: string;
          type: string;
          title: string;
          body?: string | null;
          link?: string | null;
          is_read?: boolean;
        };
        Update: Partial<Database["public"]["Tables"]["notifications"]["Insert"]>;
        Relationships: [];
      };
      user_preferences: {
        Row: Timestamps & {
          id: string;
          user_id: string;
          email_notifications: Json;
          push_notifications: Json;
          language: string;
          privacy_settings: Json;
        };
        Insert: Partial<Timestamps> & {
          id?: string;
          user_id: string;
          email_notifications?: Json;
          push_notifications?: Json;
          language?: string;
          privacy_settings?: Json;
        };
        Update: Partial<Database["public"]["Tables"]["user_preferences"]["Insert"]>;
        Relationships: [];
      };
      saved_vendors: {
        Row: Timestamps & {
          id: string;
          user_id: string;
          vendor_id: string;
        };
        Insert: Partial<Timestamps> & {
          id?: string;
          user_id: string;
          vendor_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["saved_vendors"]["Insert"]>;
        Relationships: [];
      };
      search_history: {
        Row: Timestamps & {
          id: string;
          user_id: string;
          query: string;
          filters: Json;
        };
        Insert: Partial<Timestamps> & {
          id?: string;
          user_id: string;
          query: string;
          filters?: Json;
        };
        Update: Partial<Database["public"]["Tables"]["search_history"]["Insert"]>;
        Relationships: [];
      };
      admin_logs: {
        Row: Timestamps & {
          id: string;
          admin_id: string;
          action: string;
          target_type: string | null;
          target_id: string | null;
        };
        Insert: Partial<Timestamps> & {
          id?: string;
          admin_id: string;
          action: string;
          target_type?: string | null;
          target_id?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["admin_logs"]["Insert"]>;
        Relationships: [];
      };
      categories: {
        Row: Timestamps & {
          id: string;
          name: string;
          slug: string;
          is_active: boolean;
          sort_order: number;
        };
        Insert: Partial<Timestamps> & {
          id?: string;
          name: string;
          slug: string;
          is_active?: boolean;
          sort_order?: number;
        };
        Update: Partial<Database["public"]["Tables"]["categories"]["Insert"]>;
        Relationships: [];
      };
      homepage_content: {
        Row: Timestamps & {
          id: string;
          key: string;
          value: Json;
        };
        Insert: Partial<Timestamps> & {
          id?: string;
          key: string;
          value?: Json;
        };
        Update: Partial<Database["public"]["Tables"]["homepage_content"]["Insert"]>;
        Relationships: [];
      };
      system_settings: {
        Row: Timestamps & {
          id: string;
          key: string;
          value: Json;
        };
        Insert: Partial<Timestamps> & {
          id?: string;
          key: string;
          value?: Json;
        };
        Update: Partial<Database["public"]["Tables"]["system_settings"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      is_vendor_owner: {
        Args: { _vendor_id: string };
        Returns: boolean;
      };
    };
    Enums: {
      user_role: UserRole;
      business_type: BusinessType;
      verification_status: VerificationStatus;
      booking_status: BookingStatus;
      payment_status: PaymentStatus;
      invoice_status: InvoiceStatus;
      conversation_type: ConversationType;
      message_type: MessageType;
    };
    CompositeTypes: Record<string, never>;
  };
}

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];
export type Inserts<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Insert"];
export type Updates<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Update"];

export type Profile = Tables<"profiles">;
export type Vendor = Tables<"vendors">;
export type Booking = Tables<"bookings">;
export type Payment = Tables<"payments">;
export type Review = Tables<"reviews">;
export type Conversation = Tables<"conversations">;
export type Message = Tables<"messages">;
export type Notification = Tables<"notifications">;
export type Category = Tables<"categories">;