# Deployment

The reference deployment is Vercel + Supabase, but any static host that
serves the `dist/` folder and supports SPA rewrites will work.

## Prerequisites

- A Supabase project with:
  - Tables from the SQL files in `supabase/migrations`
  - Storage buckets named `materials`, `gallery-images`, `reviews`
  - At least one user in Auth (Authentication → Users → Invite user)
  - Row Level Security policies (defined in `supabase/migrations`)
- A Vercel project linked to this repository

## Environment variables

Set these in Vercel → Settings → Environment Variables:

| Name                     | Scope            | Example                   |
| ------------------------ | ---------------- | ------------------------- |
| `VITE_SUPABASE_URL`      | Production, Prev | `https://xxx.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | Production, Prev | `eyJhbGciOiJI...`         |
| `VITE_SITE_URL`          | Production       | `https://your-domain.com` |

For the edge functions, also set project secrets via the Supabase CLI:

```bash
supabase secrets set \
  ALLOWED_ORIGINS="https://your-domain.com,http://localhost:8080"
```

## Deploying the frontend

```bash
# Build locally to verify
npm run build

# Push to main — Vercel builds automatically
git push origin main
```

`vercel.json` already carries:

- `cleanUrls: true`
- SPA rewrite for everything that doesn't start with `/api/`
- Security headers (HSTS, CSP, XFO, XCTO, Referrer-Policy,
  Permissions-Policy)
- Long-cache on `/assets/*`

## Deploying edge functions

```bash
# One-off: install the Supabase CLI
npm i -g supabase

# Link to project
supabase link --project-ref <your-project-ref>

# Deploy both functions
supabase functions deploy calculate-price
supabase functions deploy submit-inquiry
```

After deploy, verify each function accepts only POST and returns the
configured CORS headers for your origin. Requests from other origins
should be rejected.

## Post-deploy checklist

- [ ] Open `/`, `/materijali`, `/galerija`, `/faq`, `/recenzije` — no
      console errors
- [ ] `/konfigurator` — change size/material, price updates after ~500 ms
- [ ] `/konfigurator` — submit an inquiry, row appears in
      `inquiries` table and in `/admin/inquiries`
- [ ] `/recenzija` — submit review with image, row appears in reviews
- [ ] `/admin` — sign in with real credentials, all admin pages load
- [ ] `Strict-Transport-Security` header visible in DevTools on
      production domain
- [ ] CSP does not block any required resource (Supabase, fonts)
