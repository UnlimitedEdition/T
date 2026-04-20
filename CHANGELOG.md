# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Full Supabase schema migration (`supabase/migrations/20260420000000_schema.sql`)
  creating `materials`, `works`, `reviews`, `faq`, `pricing_config`,
  `inquiries`, `homepage_settings`, `newsletter_subscribers`, plus enums,
  indexes, check constraints, `set_updated_at()` trigger function.
- Demo seed data (`supabase/seed.sql`) with four materials, pricing
  configs, four gallery works, eight FAQ entries, three verified reviews,
  and homepage settings — enough to render a non-empty site immediately.
- `supabase/config.toml` so `supabase start` / `supabase db reset` work
  out of the box with signup disabled and strong password requirements.
- `docs/setup.md` with a 10-minute zero-to-running walkthrough covering
  CLI and Dashboard setup paths, admin user creation, edge function
  deploy, and smoke tests.
- `public/favicon.svg`, `public/og-image.svg`, `public/sitemap.xml`,
  updated `robots.txt` blocking `/admin`.
- React Query data layer with centralized `queryKeys` factory; query and
  mutation hooks per domain with automatic cache invalidation.
- `react-hook-form` + `zod` validation on all public forms (Kontakt,
  Recenzija, Configurator inquiry).
- `src/lib/validation.ts` with shared zod schemas.
- `src/lib/storage.ts` upload helper with size/MIME validation.
- `src/lib/pricing.ts` pure pricing function (covered by unit tests).
- Supabase Auth for the admin panel (email + password login, logout
  button in the sidebar).
- Security headers in `vercel.json` (HSTS, CSP, XFO, XCTO, Referrer,
  Permissions).
- Edge function hardening: method allowlist, input validation, shared
  CORS helper with `ALLOWED_ORIGINS` support.
- Vitest setup + 15 initial tests covering pricing, validation, and
  `useDebouncedValue`.
- GitHub Actions workflows for CI (lint, typecheck, test, build) and
  weekly CodeQL security scanning.
- Dependabot config with grouped npm and github-actions updates.
- Husky + lint-staged + commitlint enforcing Conventional Commits.
- Prettier + EditorConfig for consistent formatting.
- Issue templates (bug, feature) and pull request template.
- Full README with badges and project documentation (CONTRIBUTING,
  SECURITY, docs/).

### Changed

- TypeScript configuration moved to `strict: true` with explicit
  `strictNullChecks`, `noImplicitAny`, and `noFallthroughCasesInSwitch`.
- Domain types in `src/lib/supabase.ts` redesigned with nullable fields
  matching the real schema, plus dedicated `*Input` types for mutations.
- `Configurator` split into `SettingsPanel`, `PreviewPanel`,
  `InquiryForm`, and `useWorkTemplate` under `src/pages/configurator/`.
- Admin pages migrated from imperative `useState + useEffect(load)` to
  declarative React Query hooks.
- `AdminSidebar` uses `NavLink` with active styles and adds a logout
  control.

### Removed

- Hardcoded Supabase URL and anon key from `src/lib/supabase.ts` and
  `AdminMaterials` / `AdminWorks` / `Recenzija`. All use `VITE_*` env
  vars now.
- Hardcoded admin password (`"Pukovac123#"`) and the `sessionStorage`
  "admin-auth" flag.
- Dead code: `src/pages/AppLayout.tsx`, `src/pages/admin/RootLayout.tsx`,
  `src/lib/queryClient.ts` (redundant QueryClientProvider).
- Duplicate `getAdminReviews` / `getAdminFAQs` functions.

### Security

- Enforce Content Security Policy and HSTS in production responses.
- Rotate the Supabase anon key if the old project is reused — the
  original key from initial Lovable commit was exposed in git history.
  (Historical note: the original Supabase project was deleted, so the
  exposed key has no production impact.)

## [0.1.0] — pre-refactor

Initial Lovable-generated scaffold. See git history for commits prior
to the quality pass.
