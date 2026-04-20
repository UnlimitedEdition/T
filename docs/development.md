# Development

## Generating Supabase types

The file `src/types/database.ts` is a hand-kept placeholder. To sync it
with the actual schema:

```bash
# One-time setup
npm i -g supabase

# Login and link to the project
supabase login
supabase link --project-ref "$PROJECT_REF"

# Regenerate types
npx supabase gen types typescript \
  --project-id "$PROJECT_REF" \
  --schema public > src/types/database.ts

npm run typecheck
```

## Adding a new table/entity

1. Create / migrate the table in Supabase
2. Regenerate `src/types/database.ts` (see above) or extend by hand
3. Add typed API helpers in `src/lib/supabase.ts`:
   - `getX`, `createX`, `updateX`, `deleteX`
   - Export an `XInput` type for mutation payloads
4. Add a query hook in `src/hooks/queries/useX.ts`
5. Add mutation hooks in `src/hooks/mutations/useXMutations.ts` that
   invalidate `queryKeys.x.all` on success
6. If forms are involved, add a zod schema to `src/lib/validation.ts`
7. Use the hooks from components — never call `supabase` directly

## Adding a new edge function

1. `mkdir supabase/functions/<name>`
2. Copy the CORS helper import from an existing function
3. Validate inputs strictly (never trust the client)
4. Add `supabase functions deploy <name>` to the deployment checklist

## Running tests

```bash
npm run test             # watch mode
npm run test -- --run    # CI mode
npm run test:coverage    # v8 coverage report in ./coverage
npm run test:ui          # Vitest UI on http://localhost:51204/__vitest__/
```

Tests must not hit the real network. If you need to test a query hook,
wrap it with a QueryClient in a test `<Provider>` and mock the Supabase
client.

## Debugging

- `console.warn` and `console.error` are allowed in production code;
  `console.log` is a lint warning.
- React Query devtools are not bundled by default — install
  `@tanstack/react-query-devtools` locally if you need them.

## Common gotchas

- `.env.local` is **not** committed. The dev server expects it.
- Changing a zod schema changes form validation in real time —
  regenerate types if schema also changes the DB contract.
- The price calculation exists **in two places** (TS copy in
  `src/lib/pricing.ts` and Deno copy in `supabase/functions/calculate-price`).
  Update both together.
