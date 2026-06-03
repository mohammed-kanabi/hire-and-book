# Evently — Vendor Booking Platform

Trilingual (EN / AR / CKB), RTL-aware booking platform connecting customers with
verified vendors. Payment is **manual / admin-approved** (no Stripe).

## Stack

- **Frontend**: React 19 + TanStack Start (Vite 7) + TanStack Router + TanStack Query
- **Styling**: Tailwind CSS v4 (design tokens via `src/styles.css`, OKLCH colors)
- **Forms / Validation**: React Hook Form + Zod
- **i18n**: i18next + react-i18next (EN, AR, CKB; auto LTR/RTL)
- **Backend**: Supabase (Postgres + Auth + Storage + Realtime, RLS-first)
- **State**: TanStack Query + React Context (Auth, Notifications)
- **Icons**: lucide-react · **Toasts**: sonner

## End-to-end flow (manual payments)

```
Customer requests booking
   ↓ (notification → admin)
Customer ↔ Admin chat
   ↓
Admin approves booking          status: approved
   ↓ (notification → customer)
Admin marks payment_pending     status: payment_pending  (shows payment_instructions)
   ↓
Customer uploads receipt        → payment-receipts bucket
   ↓ (notification → admin)
Admin confirms / rejects        status: confirmed | rejected
   ↓ (notification → customer)
Booking date passes / admin closes → status: completed
   ↓
Review unlocked (RLS: completed booking required)
```

Every transition is written to `admin_logs` and produces a row in
`notifications`, delivered live via Supabase Realtime to `NotificationBell`.

## Prerequisites

- Node.js ≥ 20, [Bun](https://bun.sh) (or npm/pnpm)
- Supabase project (free tier is fine)
- Supabase CLI (`brew install supabase/tap/supabase`) for type generation

## Environment variables

Create `.env.local`:

```env
# Public (browser-safe)
VITE_SUPABASE_URL=https://<project>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon-key>
VITE_SUPABASE_PUBLISHABLE_KEY=<anon-key>
VITE_SUPABASE_PROJECT_ID=<project-ref>

# Server-only (never expose to the browser)
SUPABASE_URL=https://<project>.supabase.co
SUPABASE_PUBLISHABLE_KEY=<anon-key>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
```

## Supabase setup

1. **Create project** at https://supabase.com/dashboard.
2. **Run schema migrations** in the SQL editor in order:
   - Step 1 SQL → tables, enums, RLS helpers (`is_admin`, `has_role`, …)
   - Step 2 SQL → policies, triggers (`handle_new_user`, notification triggers)
3. **Create storage buckets** (Storage → New bucket):
   - `avatars` — public
   - `portfolios` — public
   - `payment-receipts` — **private** (only owner + admin can read)
   - `vendor-documents` — private (verification docs)
   - `homepage-media` — public
4. **Enable Google OAuth**: Authentication → Providers → Google. Add your
   client ID/secret and the redirect URL Supabase shows you.
5. **Seed initial data** (SQL editor):
   ```sql
   -- Promote your first user to admin (sign up first, then run this)
   insert into public.user_roles (user_id, role)
   select id, 'admin' from auth.users where email = 'you@example.com';

   -- Seed categories
   insert into public.categories (slug, name_en, name_ar, name_ckb, icon) values
     ('photography', 'Photography', 'تصوير', 'وێنەگرتن', 'camera'),
     ('catering',    'Catering',    'تموين',  'خواردن',   'utensils'),
     ('venues',      'Venues',      'قاعات',  'هۆڵ',      'building');

   -- Seed homepage_content
   insert into public.homepage_content (key, value) values
     ('hero', '{"title":"Find trusted vendors","subtitle":"Book in minutes","cta":"Browse vendors"}'::jsonb);

   -- Seed system_settings
   insert into public.system_settings (key, value) values
     ('site_name',            '"Evently"'::jsonb),
     ('contact_email',        '"hello@evently.app"'::jsonb),
     ('payment_instructions', '"Transfer to IBAN ... and upload the receipt."'::jsonb),
     ('default_language',     '"en"'::jsonb);
   ```
6. **Generate types** (re-run after every schema change):
   ```sh
   supabase gen types typescript --project-id <project-ref> \
     --schema public > src/@types/database.types.ts
   ```

## Install & run

```sh
bun install
bun run dev          # http://localhost:5173
bun run build        # production build
bun run preview      # serve production build locally
```

## Feature checklist

- [x] **Auth** — email/password + Google OAuth, password reset, email verify
- [x] **i18n** — EN / AR / CKB with auto RTL; per-namespace JSON
- [x] **Vendors** — listing + filters, public profile, services & portfolio
- [x] **Vendor registration** — 3-step wizard with role promotion
- [x] **Bookings** — request, status timeline, customer ↔ admin chat
- [x] **Payments (manual)** — admin marks pending → receipt upload → admin confirm/reject
- [x] **Reviews** — gated by completed booking (RLS-enforced)
- [x] **Notifications** — Realtime `postgres_changes` + bell dropdown + toast
- [x] **Saved vendors** — favorites
- [x] **Search** — debounced, advanced filters, URL-synced
- [x] **Admin panel** — users, vendors, bookings, payments approval, content,
      settings, verification queue, audit log
- [x] **Dynamic public content** — Home reads `homepage_content`, vendor pages
      read `categories`, footer/contact read `system_settings`
- [x] **Storage** — avatars, portfolios, payment receipts (private), docs

## Folder structure

```
evently/
├── README.md
├── package.json
├── vite.config.ts
├── supabase/
│   └── migrations/                   # SQL schema + policies
└── src/
    ├── @types/
    │   ├── database.types.ts         # generated from Supabase
    │   └── vendor.types.ts
    ├── context/
    │   ├── AuthContext.tsx
    │   └── NotificationContext.tsx   # realtime bell + toasts
    ├── hooks/
    │   ├── useAuth.ts
    │   ├── useTranslate.ts
    │   └── useUpload.ts              # Supabase Storage wrapper
    ├── i18n/
    │   ├── config.ts                 # langs, flags, RTL, namespaces
    │   ├── index.ts                  # i18next init
    │   └── locales/{en,ar,ckb}/{common,auth,vendors,admin}.json
    ├── lib/
    │   └── supabase.ts               # browser client
    ├── components/
    │   ├── common/                   # Button, Card, Modal, Avatar, Rating,
    │   │                             # Badge, Pagination, EmptyState,
    │   │                             # LanguageSwitcher, NotificationBell, ...
    │   ├── forms/                    # Input, TextArea, Select, Checkbox,
    │   │                             # RadioGroup, FileUpload, DatePicker
    │   ├── layout/                   # Navbar, Sidebar, Footer, AuthLayout
    │   ├── admin/                    # StatCard, DataTable, StatusBadge, charts
    │   └── vendors/                  # VendorCard, VendorFilters
    ├── services/
    │   ├── api/                      # admin, vendors, categories (typed)
    │   └── queries/                  # TanStack Query hooks per domain
    ├── utils/
    │   └── validators.ts             # Zod schemas
    ├── routes/                       # TanStack file-based routes
    │   ├── __root.tsx                # providers + shell
    │   ├── index.tsx                 # public home (reads homepage_content)
    │   ├── _public.*                 # login / register / forgot / verify
    │   ├── _authenticated.*          # dashboard, bookings, messages, profile,
    │   │                             # vendor.register, vendor.manage, saved
    │   ├── _admin.admin.*            # admin sub-routes (gated by is_admin())
    │   ├── vendors.index.tsx
    │   ├── vendors.$vendorId.tsx
    │   ├── search.{index,advanced}.tsx
    │   ├── reviews.$vendorId.tsx
    │   ├── about/contact/help/privacy/terms/unauthorized.tsx
    │   └── reset-password.tsx
    ├── router.tsx
    ├── start.ts                      # functionMiddleware (attachSupabaseAuth)
    ├── server.ts
    └── styles.css                    # design tokens (OKLCH)
```

## How to test the full flow

1. Sign up two accounts: a **customer** and an **admin** (promote via SQL above).
2. As a third user, register as a **vendor** (3-step wizard).
3. As admin: approve the vendor in `/admin/verification`.
4. As customer: open the vendor → **Request booking**.
5. As admin: open `/admin/bookings`, message the customer, then **Approve**.
6. As admin: switch the booking to **Payment pending**.
7. As customer: open the booking → upload **payment receipt**.
8. As admin: open `/admin/payments` → **Confirm**.
9. After the booking date / mark **Completed** — customer can now leave a
   review at `/reviews/write/:vendorId` (RLS denies otherwise).
10. Verify `NotificationBell` lights up live for both sides at every step.