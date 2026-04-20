# Architecture

High-level overview of how the T app is put together.

## Layers

```
┌──────────────────────────────────────────────────────────────┐
│ UI (React 18)                                                │
│  - pages/*  public + admin screens                           │
│  - components/ui/*  shadcn primitives                        │
└─────────────────────┬────────────────────────────────────────┘
                      │  uses
                      ▼
┌──────────────────────────────────────────────────────────────┐
│ Hooks (TanStack Query + RHF)                                 │
│  - hooks/queries/*     read                                  │
│  - hooks/mutations/*   write + auto invalidate               │
│  - hooks/useAuth, useDebouncedValue                          │
└─────────────────────┬────────────────────────────────────────┘
                      │  calls
                      ▼
┌──────────────────────────────────────────────────────────────┐
│ lib/supabase.ts — single Supabase client + typed API         │
│ lib/storage.ts  — Supabase Storage uploads                   │
│ lib/validation.ts — zod schemas used by RHF and Vitest       │
│ lib/pricing.ts   — pure pricing (unit tested)                │
│ lib/env.ts       — runtime env var validation                │
└─────────────────────┬────────────────────────────────────────┘
                      │  HTTPS
                      ▼
┌──────────────────────────────────────────────────────────────┐
│ Supabase                                                     │
│  - Postgres (tables: materials, works, reviews, faq,         │
│                     inquiries, pricing_config, homepage)     │
│  - Auth (admin login)                                        │
│  - Storage buckets: materials, gallery-images, reviews       │
│  - Edge Functions: calculate-price, submit-inquiry           │
└──────────────────────────────────────────────────────────────┘
```

## Key principles

1. **Secrets live in env** — `src/lib/env.ts` fails fast at startup if a
   required variable is missing. The client file in `src/lib/supabase.ts`
   does not contain literal URLs or keys.
2. **Components never call Supabase directly.** They call query/mutation
   hooks. Mutations invalidate the matching list query on success, so
   lists stay consistent without manual refetches.
3. **Validation runs twice** — zod in the browser for UX, and again in
   the edge function for authority. Dimensions and text lengths are
   clamped in both places.
4. **Pricing is pure.** `computePrice()` in `src/lib/pricing.ts` has no
   side effects and is the single source of truth for unit tests. The
   Deno edge function keeps its own copy (because Deno can't import Vite
   modules), but both are structurally identical and reviewed together.
5. **Every query is keyed through `queryKeys`.** Typos become compile
   errors; invalidations stay in sync with reads.

## Configurator flow

```
User input ──┐
             ▼
       SettingsPanel  ───────► setConfig(state)
                                  │
                                  ▼
                         useCalculatedPrice(params)
                         - debounces via useDebouncedValue
                         - calls calculate-price edge function
                         - returns { price, breakdown }
                                  │
                                  ▼
                          PreviewPanel renders SVG +
                          price label; on "Send inquiry"
                          the InquiryForm opens and POSTs
                          to submit-inquiry.
```

`?workId=` in the URL triggers `useWorkTemplate`, which seeds the
configurator from the matching gallery item and then clears the param.

## Admin auth

- `/admin/*` routes are wrapped in `<AdminLayout>`, which subscribes to
  Supabase's `onAuthStateChange`.
- If there is no session, `<AdminAuth>` renders the email/password form.
- On successful sign-in the layout re-renders with the child route.
- `AdminSidebar` exposes a logout action that calls
  `supabase.auth.signOut()` and redirects to `/admin`.

Create admin users via the Supabase Dashboard (Authentication → Users).
No public signup is exposed by the app.

## Tests

- Unit: `*.test.ts` co-located with the module (`pricing.test.ts`,
  `validation.test.ts`, `useDebouncedValue.test.ts`).
- Setup: `src/test/setup.ts` wires up Testing Library, mocks
  `matchMedia`, and polyfills `ResizeObserver`.
- CI runs `vitest --run` with fake env vars so network calls to
  Supabase never happen during tests.
