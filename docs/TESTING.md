# Testing

GitHub Actions runs everything below, except the live AI tests, on each pull request and on pushes to `main`, `feat/**` and `fix/**`.
See [`ci.yml`](../.github/workflows/ci.yml).

| What | Command | Where | Needs |
| :--- | :--- | :--- | :--- |
| Backend tests | `npm test` | `backend` | Nothing |
| Backend style and build | `npm run lint`, `npm run build` | `backend` | Nothing |
| Frontend tests | `npm test` | `frontend` | Nothing |
| Frontend types and build | `npm run lint`, `npm run build` | `frontend` | Nothing |
| Browser tests | `npm run test:e2e` | `frontend` | Both builds, and `npx playwright install` once |
| Supabase | see below | both | Docker |
| Real AI providers | see below | `backend` | A key |

## Browser tests

They start the built API and the built website, and use every screen as a person would. Outside services are played by stand-ins: `e2e/support.ts`
for the Quran, prayer times and weather, and `e2e/fake-ai.mjs` for the AI. So they prove how the app behaves, not that those services work.

- Chromium also covers offline use, updates, and layouts at 320 and 390 px in three languages and at 768 and 1024 px.
- Firefox and WebKit run the rest. WebKit is Safari's engine on Linux. It is not Safari on an iPhone.

```bash
npx playwright test --project chromium
npx playwright test --project firefox e2e/quran.spec.ts
```

## Supabase

A local stack in Docker. The migrations run as they would in the SQL editor.

```bash
npx supabase start
for f in backend/prisma/migrations/*.sql; do psql postgresql://postgres:postgres@127.0.0.1:54322/postgres -v ON_ERROR_STOP=1 -f "$f"; done
export SUPABASE_TEST_URL=http://127.0.0.1:54321 SUPABASE_TEST_MAIL_URL=http://127.0.0.1:54324
export SUPABASE_TEST_ANON_KEY=...   # printed by: npx supabase status -o env

(cd frontend && npx playwright test)   # one person's way through the app

# The API tests need accounts that are confirmed at once: set enable_confirmations = false in
# supabase/config.toml, then run `npx supabase stop` and `npx supabase start`.
(cd backend && APP_URL=http://localhost:4173 npx vitest run supabase.integration)
```

The hosted project has its own [checklist](SUPABASE_SETUP.md#5-checklist-for-the-hosted-project). Never point these tests at it.

## Real AI providers

Each provider is skipped without its key. The tests ask three questions in English, Arabic and Amharic, and check the language and the references.

```bash
cd backend
read -rs GROQ_API_KEY && export GROQ_API_KEY   # paste the key, nothing is shown
npx vitest run aiProviders.live
```

The same works with `GEMINI_API_KEY` and `OPENROUTER_API_KEY`. A skipped test is not a passed test.

## What only a person can check

- Phones, tablets, Safari and a screen reader: [DEVICE_CHECKLISTS.md](DEVICE_CHECKLISTS.md). The automated check finds only part of the accessibility problems.
- The Amharic and Arabic text: [TRANSLATION_REVIEW.md](TRANSLATION_REVIEW.md).
- The Azkar that have no source yet: [AZKAR_REVIEW.md](AZKAR_REVIEW.md).
