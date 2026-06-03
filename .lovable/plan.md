
# Step 3 Plan — TanStack Start adaptation

**Decision:** Option 1. Keep the existing TanStack Start + TanStack Router + Tailwind v4 scaffold. It's faster (no rebuild), keeps SSR + type-safe routing, and the project already has the right Vite/TS/Worker config. Backend points at the supabase.com project you created in Step 1.

Where your spec mismatches the scaffold, I'll translate the intent (not the literal API). Mapping below.

## Spec → TanStack translation

| Step-3 spec | What I'll actually do | Why |
|---|---|---|
| `react-router-dom` | TanStack Router file-based routes in `src/routes/` | Already the project's router; type-safe |
| Tailwind v3 + `tailwind.config.js` + `postcss.config.js` | Tailwind v4 tokens in `src/styles.css` (`@theme`, `:root`, oklch) | Already wired; v4 doesn't use those configs |
| New `vite.config.ts` | Keep existing one | Already configured for TanStack Start + Worker |
| `App.tsx` with `QueryClientProvider` | Already in `src/routes/__root.tsx` (`RootComponent`) | Idiomatic spot in this scaffold |
| `ProtectedRoute` / `PublicRoute` / `AdminRoute` components | Pathless layout routes: `_authenticated.tsx`, `_public.tsx`, `_admin.tsx` with `beforeLoad` gates (`ssr: false`) | TanStack's native guard pattern; no redirect race |
| `src/context/AuthContext.tsx` + `useAuth` | Same files, same shape (session, user, profile, isAuthenticated/isVendor/isAdmin, signUp/signIn/signInWithGoogle/signOut/resetPassword/updatePassword) | Your spec is fine here — just consumed by route `beforeLoad` instead of `<ProtectedRoute>` wrappers |
| `.env.local` for `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` | Same | Standard Vite pattern |

## What I'll deliver (build mode)

### A. Dependencies
Add via `bun add`: `@supabase/supabase-js @tanstack/react-query react-i18next i18next i18next-browser-languagedetector react-hook-form zod @hookform/resolvers lucide-react date-fns`. (React 19, TS, Vite, Tailwind v4, TanStack Router/Query already present.)

### B. Folder structure (created on first use of each folder)
```
src/
  @types/database.types.ts          # hand-written fallback matching Step 1
  lib/supabase.ts                   # typed browser client
  components/{layout,common,forms,vendor,booking,messaging,review,admin}/
  services/{api,queries}/           # TanStack Query hooks
  hooks/{useAuth.ts,...}
  context/AuthContext.tsx
  i18n/{index.ts,locales/{en,ar,ckb}/common.json}
  utils/, styles/                   # styles.css already at src/styles.css
  routes/
    __root.tsx                      # add QueryClientProvider, AuthProvider, i18n init, dir=rtl/ltr
    _public.tsx                     # layout: redirect signed-in users away from /auth
    _public.auth.tsx                # /auth (login/signup/forgot)
    _public.reset-password.tsx      # /reset-password (recovery flow)
    _authenticated.tsx              # ssr:false, beforeLoad redirects to /auth
    _admin.tsx                      # ssr:false, beforeLoad requires profile.role='admin'
    index.tsx                       # keep public home (real content later in Step 4+)
```

### C. Supabase wiring
- `.env.local` + `.env.example` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
- `src/lib/supabase.ts` — `createClient<Database>` with `persistSession: true`, `autoRefreshToken: true`, `detectSessionInUrl: true`
- `src/@types/database.types.ts` — hand-written `Database` type covering every table/enum from Step 1 so the strict TS build is green now. Include the exact `npx supabase gen types typescript --project-id <ref> > src/@types/database.types.ts` command in a top-of-file comment for when you want to regenerate.

### D. TanStack Query
- `QueryClient` already created per-request in `src/router.tsx` (good — no SSR leak)
- `QueryClientProvider` already wraps `<Outlet />` in `__root.tsx`
- I'll add `defaultPreloadStaleTime: 0` (already set) and confirm `staleTime`/retry defaults

### E. Auth (real, not mocked)
- `src/context/AuthContext.tsx`:
  - State: `session`, `user`, `profile` (from `profiles` table), `loading`
  - Methods: `signUp(email, password, profileData)` with `emailRedirectTo: window.location.origin`, `signIn`, `signInWithGoogle` (with `redirectTo: window.location.origin`), `signOut`, `resetPassword` (with `redirectTo: window.location.origin + '/reset-password'`), `updatePassword`
  - Subscribes to `supabase.auth.onAuthStateChange`; loads `profile` on session change
  - Exposes `isAuthenticated`, `isVendor` (role='vendor'), `isAdmin` (role='admin')
  - On auth change: `queryClient.invalidateQueries()` + `router.invalidate()` (prevents stale data after sign-in/out)
- `src/hooks/useAuth.ts` — thin consumer of the context (throws if used outside provider)
- Route guards via TanStack layouts (not wrapper components):
  - `_authenticated.tsx`: `ssr:false`, `beforeLoad` calls `supabase.auth.getUser()`; if no user → `throw redirect({ to: '/auth' })`. No flicker because `ssr:false` skips SSR for the subtree.
  - `_admin.tsx`: `ssr:false`, `beforeLoad` checks user + `profiles.role='admin'`; if not admin → redirect to `/`
  - `_public.tsx` for `/auth` and `/reset-password`: if already signed in → redirect to `/dashboard`

### F. i18n + RTL
- `src/i18n/index.ts` — i18next + LanguageDetector + react-i18next, three resources (en/ar/ckb), `fallbackLng: 'en'`
- Stub `common.json` per locale with the handful of keys the auth/route shell uses (`nav.home`, `auth.sign_in`, etc. — snake_case)
- `__root.tsx` sets `<html lang>` and `dir` (rtl for ar/ckb, ltr for en) reactively
- `src/styles.css` gets a small RTL block (logical properties already covered by Tailwind v4)

### G. Google OAuth setup (docs, not code)
A short numbered guide for the Supabase dashboard:
1. Google Cloud Console → OAuth consent screen → External → fill app name/email
2. Credentials → Create OAuth client ID → Web application
3. Authorized redirect URI = `https://<project-ref>.supabase.co/auth/v1/callback`
4. Copy Client ID + Client Secret
5. Supabase dashboard → Authentication → Providers → Google → enable, paste ID/secret, save
6. Authentication → URL Configuration → Site URL = your prod URL; add `http://localhost:5173` and your Lovable preview URL to redirect allow-list

## Out of scope for Step 3
- No vendor/booking/messaging UI yet (Steps 4+)
- No actual page content beyond `/auth`, `/reset-password`, and a placeholder authenticated `/dashboard` to prove the gates work
- No admin UI yet — just the `_admin` gate

## Risks to confirm before I build
1. **Tailwind v4 tokens vs your spec hex values.** Your spec says `#6366f1`, `#ec4899`, etc. Tailwind v4 here uses `oklch`. I'll add the indigo/pink/slate tokens to `src/styles.css` as oklch equivalents of those exact hex values (visually identical), exposed as `--color-primary`, `--color-secondary`, etc. OK?
2. **Hand-written `Database` type vs generated.** I'll write it once now so the build is green. You regenerate later with the CLI command once you've installed `supabase` CLI locally. OK?

Reply "go" to build, or tell me to change anything above.
