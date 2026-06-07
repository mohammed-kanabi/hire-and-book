## Goal

Replace the homepage's mock vendor cards and let admins manage real vendors from `/admin/vendors`.

## Current state

- The codebase references a `vendors` table (typed in `src/@types/database.types.ts`, used by `vendorsApi`, `VendorCard`, `/vendors`, registration flow), but the table **does not actually exist in the database** — only `profiles`, `hero_gallery_images`, `gallery_preferences` are migrated.
- `/admin/vendors` is a placeholder page.
- Home (`src/routes/index.tsx`) hardcodes 3 "Top vendors this week" cards and 6 category tiles with Unsplash images.

## Plan

### 1. Database migration

Create the missing tables to match the existing TypeScript types:

- `vendors` — business_name, business_type (enum), description, city, country, website, verification_status, rating, total_reviews, is_featured, **+ cover_image_url** (new, so homepage cards have real imagery)
- `vendor_services` — name, description, price
- `vendor_portfolio` — image_url, caption

Enums: `business_type` (catering, photography, decoration, venue, entertainment, other), `verification_status` (pending, approved, rejected).

RLS:
- Public can read vendors where `verification_status='approved'` and their services/portfolio
- Vendor owners can manage their own row + services + portfolio
- Admins can manage everything (via `is_admin()`)

Grants: `authenticated` full CRUD on own rows; `anon` SELECT for approved vendors only; `service_role` full.

### 2. Admin vendor management page

Replace `_admin.admin.vendors.tsx` placeholder with a real page:

- Table listing all vendors (name, type, city, status, rating, featured)
- "Add vendor" dialog with a form (business_name, business_type, description, city, country, website, cover image URL, featured toggle, approve immediately)
- Row actions: edit, toggle featured, approve/reject, delete
- Uses existing `vendorsApi` patterns + a small `adminVendorsApi` for unfiltered listing

### 3. Wire homepage to real data

- **Top vendors this week**: replace the 3 hardcoded cards with `vendorsApi.featured(3)` — uses cover_image_url, real name, business_type label, rating. Hide section when empty.
- **Categories tiles**: keep the visual layout (it's part of the design) but compute the "X Verified Pros" counts dynamically per `business_type` from approved vendors. Keep the existing tile imagery as decorative backgrounds since these represent categories, not specific vendors.

### 4. Out of scope (ask separately if wanted)

- Image upload UI (admin pastes a public image URL for now; can wire Cloud storage upload next)
- Bookings/payments/reviews tables (also missing — separate effort)
- Replacing hero gallery / "Real moments" stack imagery

## Technical notes

- All vendor list/featured calls already exist in `vendorsApi`; only need an admin-scoped variant that ignores `verification_status='approved'`.
- The vendor cover image is a new column; default `null` and cards fall back to a neutral gradient placeholder.
- Mutations use `useMutation` + `queryClient.invalidateQueries(['vendors'])` (TanStack Query is already wired).
