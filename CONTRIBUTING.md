# Contributing

Hvala što želiš da doprineseš! Ovaj dokument objašnjava kako da postaviš
razvojno okruženje i koja pravila važe za izmene.

## Development setup

1. Node.js 22+ i npm 10+
2. `npm install`
3. Kopiraj `.env.example` u `.env.local` i popuni Supabase kredencijale
4. `npm run dev`

Husky će se automatski postaviti preko `npm install` (koristi `prepare` skriptu).

## Branching i commit stil

- Radi iz ažurirane `main` / `master` grane
- Branch imena: `feat/nesto`, `fix/nesto`, `chore/nesto`, `docs/nesto`
- Commit poruke prate [Conventional Commits](https://www.conventionalcommits.org/):
  - `feat:`, `fix:`, `docs:`, `style:`, `refactor:`, `perf:`, `test:`, `build:`,
    `ci:`, `chore:`, `revert:`
  - `commitlint` u `commit-msg` hook-u odbiće nepoštovane poruke

Primer:

```text
feat(configurator): add LED color picker
```

## Provere pre PR-a

Pre nego što otvoriš PR, lokalno pokreni:

```bash
npm run lint
npm run typecheck
npm run test -- --run
npm run build
```

CI (`.github/workflows/ci.yml`) radi iste provere plus `prettier --check`.

### Testovi

- Pisati jedinične testove uz nove `src/lib/*` funkcije i hookove
- Za UI komponente preferirati testiranje po **ponašanju** (Testing Library)
  umesto po internim detaljima
- Minimum: svaki novi PR koji menja logiku treba da doda ili ažurira test

## Code style

- TypeScript **strict**. Bez `any`. Gde tip nije jasan, koristi `unknown` i
  suzi sa `instanceof` / zod-om.
- Data fetching isključivo preko TanStack Query hookova u `src/hooks/queries`
  i `src/hooks/mutations` — nikad direktno `supabase` poziv iz komponente
- Forme: `react-hook-form` + zod schema iz `src/lib/validation.ts`
- Env vars: dodaj u `.env.example`, `src/lib/env.ts` (zod) i `src/vite-env.d.ts`
- Ne dodaj nove `console.log`-ove u production kod — `console.warn` / `console.error`
  su dozvoljeni
- Prefer named exports za utilities; default export za stranice i komponente
  koje renderuju jedan ekran

## Sigurnost

- **Nikad** ne commit-uj `.env*` (osim `.env.example`). `.gitignore` to pokriva
- Ne stavljaj korisničke ulaze direktno u `dangerouslySetInnerHTML` — koristi
  shadcn/ui komponente ili escape-uj
- Prijavi ranjivosti privatno preko [Security Policy](./SECURITY.md)

## Review proces

- Svaki PR prolazi kroz CI i bar jedan review
- PR opis mora da popuni šta/zašto i test plan (template je obavezan)
- Screenshot/video za UI izmene
