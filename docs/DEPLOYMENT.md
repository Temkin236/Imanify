# Deployment

A new commit on GitHub does not prove that the live site changed. Step 4 does.

## 1. Supabase

Follow [SUPABASE_SETUP.md](SUPABASE_SETUP.md). Do this first: the new API needs migration 03.

## 2. API on Render

`render.yaml` describes the service. If the service was made by hand, copy these values into its settings.

| Setting | Value |
| :--- | :--- |
| Root directory | `backend` |
| Build command | `npm ci --include=dev && npm run build` |
| Start command | `node dist/server.js` |
| Health check path | `/api/health` |

| Variable | Value | Secret |
| :--- | :--- | :---: |
| `NODE_VERSION` | `22` | |
| `NODE_ENV` | `production` | |
| `CORS_ORIGIN` | The address of the app. Several are separated by commas | |
| `APP_URL` | The address of the app. Password emails lead here | |
| `SUPABASE_URL` | From Supabase | |
| `SUPABASE_ANON_KEY` | From Supabase | |
| `GROQ_API_KEY`, `GEMINI_API_KEY`, `OPENROUTER_API_KEY` | At least one | yes |

The free plan sleeps after a quiet time, so the first request can take about a minute.

## 3. App on Vercel

| Setting | Value |
| :--- | :--- |
| Root directory | `frontend` |
| Production branch | `main` |
| `VITE_API_BASE_URL` | `https://<your-api>/api` |

`vercel.json` holds the build, the page rules and the security headers. `VITE_API_BASE_URL` is read when the site is built, so build again after a change.

## 4. Check the live site

- [ ] `https://<your-api>/api/health` answers, and Render shows the commit you expect.
- [ ] Vercel's production deployment shows the same commit.
- [ ] The [Supabase checklist](SUPABASE_SETUP.md#5-checklist-for-the-hosted-project) passes on the live address.
- [ ] A question to the assistant is answered by a provider. "Comes from Imanify's own reference library" means that no AI key works.
- [ ] One question each in English, Amharic and Arabic is answered in that language.
- [ ] Prayer times, the Quran and the weather load.
- [ ] Install the app on a phone, switch to airplane mode and open it.
- [ ] The browser console shows no blocked request.

## Going back

Redeploy the previous version in Render and Vercel. The migrations remove no data and can stay in place.
Never go back to a commit from before 22 December 2026: its sign-in was not safe.
