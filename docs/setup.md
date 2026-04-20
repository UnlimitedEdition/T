# Setup guide

From zero to a working instance in ~10 minutes.

## Prerequisites

- Node.js 22+ and npm 10+
- A free Supabase account (https://supabase.com)
- (Optional) Supabase CLI for local dev / deploying edge functions:
  ```bash
  npm install -g supabase
  ```

## 1. Clone and install

```bash
git clone https://github.com/unlimitededition/t.git
cd t
npm install
```

## 2. Create a Supabase project

1. https://supabase.com/dashboard → **New Project**
2. Name: `t-laser-wood-design` (or anything)
3. Region: closest to your users (Frankfurt for EU / Balkans)
4. Database password: generate + save it
5. Wait ~2 minutes for provisioning

## 3. Apply the schema

Two paths — pick one:

### A. Using the Supabase CLI (recommended)

```bash
supabase login
supabase link --project-ref <your-project-ref>

# Apply migrations
supabase db push

# Seed demo data (optional)
supabase db reset          # wipes local db and re-applies migrations + seed.sql
# ...or on a remote project, paste supabase/seed.sql into the SQL editor
```

### B. Using the Supabase SQL Editor (no CLI)

In the dashboard → **SQL Editor** → **New query**, paste and run in order:

1. `supabase/migrations/20260420000000_schema.sql`
2. `supabase/migrations/20260420000001_rls_policies.sql`
3. `supabase/seed.sql` _(optional — demo data)_

## 4. Configure environment variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Get your values from **Dashboard → Settings → API**:

```ini
VITE_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGci...
VITE_SITE_URL=http://localhost:8080
```

## 5. Create an admin user

The app has no public signup — admins are provisioned via the dashboard.

1. Dashboard → **Authentication** → **Users** → **Add user** → **Create new user**
2. Enter email + password (≥ 10 characters, with uppercase, lowercase, digit, symbol)
3. Uncheck "Auto confirm" → **Send magic link** or just "Create user"

Now `npm run dev` and log in at `http://localhost:8080/admin`.

## 6. Deploy edge functions

The price calculator and inquiry submission run as Supabase Edge Functions.

```bash
# Set the CORS allowlist
supabase secrets set \
  ALLOWED_ORIGINS="https://your-domain.com,http://localhost:8080"

# Deploy
supabase functions deploy calculate-price
supabase functions deploy submit-inquiry
```

The functions are configured with `verify_jwt = false` in
`supabase/config.toml` because anonymous users submit inquiries.
Input validation is done in the function itself.

## 7. Deploy the frontend (Vercel)

1. https://vercel.com/new → **Import** this repository
2. Framework preset: **Vite**
3. Environment Variables:

   | Name                     | Value                             |
   | ------------------------ | --------------------------------- |
   | `VITE_SUPABASE_URL`      | Copied from Supabase API settings |
   | `VITE_SUPABASE_ANON_KEY` | Copied from Supabase API settings |
   | `VITE_SITE_URL`          | `https://your-project.vercel.app` |

4. Click **Deploy**.

After the first deploy, add the production domain to the edge function
`ALLOWED_ORIGINS` secret and redeploy the functions.

## 8. Smoke test

- `/` loads without console errors
- `/materijali` shows 4 seeded materials
- `/galerija` shows 4 seeded works
- `/faq` shows 8 categories of questions
- `/konfigurator` → change dimensions → price updates within ~500 ms
- Submit an inquiry → row appears in Supabase **Table Editor → inquiries**
- `/admin` → log in with the user you created → all 6 admin pages load

If any of that fails, check:

- Browser console for CORS errors → update `ALLOWED_ORIGINS`
- Network tab for 401 → env vars aren't picked up (rebuild)
- Supabase logs → RLS policy rejected a query (check you applied
  both migration files, not just the schema)
