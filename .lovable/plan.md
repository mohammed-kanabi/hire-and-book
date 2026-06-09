# i18n cleanup — full codebase

Scan found **33 files** with **~250–280 hardcoded English strings** still in JSX, placeholders, toasts, and aria-labels. Auth flows, home, search, vendor profile and most public pages are already translated — the remaining work is concentrated in admin, settings, vendor management, budget, and a handful of layout/common components.

I'll do this in **5 batches**, each one self-contained (add keys to en/ar/ckb + replace strings + typecheck). After each batch you can review before I move on.

## Batch 1 — Top user-facing surfaces (~75 strings)
Highest impact for end-users.
- `src/routes/_authenticated.settings.tsx` (~35) — new `settings` namespace
- `src/routes/_authenticated.budget.tsx` (~18) — new `budget` namespace
- `src/routes/_authenticated.vendor.manage.tsx` (~20) — extend `vendors`
- `src/routes/_authenticated.support.tsx` (~8) — new `support` namespace
- `src/routes/_authenticated.bookings.index.tsx` (~5) — extend `booking`
- `src/routes/_authenticated.messages.index.tsx` + `messages.$conversationId.tsx` (~7) — new `messages` namespace

## Batch 2 — Admin panel routes (~115 strings)
- `_admin.admin.theme.tsx` (~25)
- `_admin.admin.vendors.tsx` (~15)
- `_admin.admin.content.tsx` (~14)
- `_admin.admin.payments.tsx` (~14)
- `_admin.admin.analytics.tsx` (~10)
- `_admin.admin.users.tsx` (~9)
- `_admin.admin.security.tsx` (~8)
- `_admin.admin.settings.tsx` (~7)
- `_admin.admin.support.tsx`, `doctor.tsx`, `services.tsx`, `verification.tsx`, `bookings.tsx`, `index.tsx` (~14 combined)
- All keys extend the existing `admin` namespace

## Batch 3 — Components (admin + vendors) (~18 strings)
- `src/components/admin/HomeTilesEditor.tsx` (~8)
- `src/components/admin/DataTable.tsx` (~1)
- `src/components/vendors/VendorFiltersSheet.tsx` (~5)
- `src/components/vendors/AvailabilityCalendar.tsx` (~4)
- `src/components/vendors/CompareDock.tsx` (~1)

## Batch 4 — Layout & common components (~28 strings)
Mostly aria-labels (matters for Arabic/Kurdish a11y).
- `src/components/common/ImageCropDialog.tsx` (~8)
- `src/components/common/ImageUploader.tsx` (~5)
- `src/components/common/NotificationBell.tsx` (~3)
- `src/components/layout/Sidebar.tsx` (~4)
- `src/components/layout/Footer.tsx` (~4) — social aria-labels
- `src/components/layout/AppBar.tsx` (~3)
- `src/components/layout/Navbar.tsx`, `MobileTabBar.tsx`, `AuthLayout.tsx` (~4 combined)

## Batch 5 — Cleanup / leftovers (~14 strings)
- `src/routes/_authenticated.vendor.register.tsx` (~6)
- `src/routes/_authenticated.profile.tsx` (~2)
- `src/routes/compare.tsx` (~2)
- `src/routes/vendors.index.tsx` (~1)
- Final sweep with `scripts/check-i18n.mjs` + `bunx tsc --noEmit`

## Decisions I need from you

1. **Theme studio preview text** (`_admin.admin.theme.tsx`): strings like *"Your wedding, beautifully planned"*, *"Floral arrangements"* appear inside a brand-preview mockup. Translate them, or leave as fixed English demo content?
2. **Missing `ar/` and `ckb/` namespace files** (`budget.json`, `messages.json`, `support.json`, `settings.json`, `bookings.json`): I'll create them with full translations in EN + AR + CKB. Confirm OK.
3. **Order**: start with Batch 1 (user-facing) as proposed, or a different order?

## Technical notes
- All keys snake_case, grouped under feature namespaces.
- Every batch: add keys to `en/`, `ar/`, `ckb/` simultaneously; run `bunx tsc --noEmit` before claiming done.
- No business-logic changes — JSX text, placeholders, toasts, aria-labels only.
- Skipping files already verified clean (auth, home, search, public legal pages).
