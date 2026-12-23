# Deployment

A new commit on GitHub does not prove that the live site changed. Step 4 does.

Keep this order: Supabase, API, app. The new app needs the new API, and the new API needs migration 03.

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
| `GROQ_API_KEY`, `GEMINI_API_KEY`, `OPENROUTER_API_KEY` | At least one. Set a spending limit at the provider too | yes |
| `AI_DAILY_LIMIT_PER_PERSON`, `AI_DAILY_LIMIT_TOTAL` | `60` and `1500`, or what your quota allows | |
| `TRUST_PROXY_HOPS` | `3`, then check it as below | |
| `ERROR_WEBHOOK_URL` | Optional, see [MONITORING.md](MONITORING.md) | yes |

**Check `TRUST_PROXY_HOPS`.** Open `https://<your-api>/api/health` on a phone without Wi-Fi and compare `yourAddress` with what a "what is my IP" page shows. If they differ, change
the number by one and look again. While it is wrong, all visitors share one limit and can lock each other out of signing in.

The free plan sleeps after a quiet time, so the first request can take about a minute.

## 3. App on Vercel

### First choose one project

GitHub shows **four** Vercel projects that built this repository, last on 25 September 2026. The newest build of three worked and one failed. Only the owner can see which one people use.

| Project | Address to look at | Last build |
| :--- | :--- | :--- |
| `imanify-l91a` | https://imanify-l91a.vercel.app | Worked |
| `imanify` | https://imanify.vercel.app | **All 52 builds that GitHub recorded failed**, since March. The address answers all the same, so it may belong to one of the other projects or show a build made another way. It is the website address in the repository's About box |
| `imanify-xect` | https://imanify-xect.vercel.app | Worked |
| `imanify-dnwj` | Unknown. The obvious address does not open | Worked |

1. In Vercel, open each project: **Settings > Domains** (its address), **Settings > Environment Variables** (is `VITE_API_BASE_URL` there?) and **Analytics** or **Logs** (is it visited?).
2. Keep the one whose address people already have. `imanify` has the best address. Look which project owns it. If it is the failing one, read its build log and check that its root directory is `frontend`.
3. Put its address in `CORS_ORIGIN` and `APP_URL` on Render and in Supabase. **`render.yaml` names `imanify.vercel.app`. If you keep `imanify-l91a`, change both values, or the app cannot reach the API.**
4. In the other projects, use **Settings > Git > Disconnect**. This can be undone. Delete a project only when nobody needs its address any more.

### Settings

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
- [ ] `yourAddress` in `/api/health` is your own public address.
- [ ] A test report arrives in the log: see [MONITORING.md](MONITORING.md).

## Going back

| What broke | Do this |
| :--- | :--- |
| The app | Vercel > Deployments > the last good one > **Promote to Production** (or Instant Rollback) |
| The API | Render > your service > Events > the last good deploy > **Rollback** |
| Both | The app first, then the API |
| The database | Nothing. The migrations only add things and remove no data, so older code of this branch works with them. Restore the backup only if data was damaged |
| The merge itself | `git revert -m 1 <merge commit>` in a new branch, then merge that. No force push |

Never go back to a commit from before 22 December 2026: its sign-in was not safe, and the deployments of September on Vercel are such commits. So the first release has no
older version to return to. If it fails, suspend the service on Render until the problem is fixed.

## When something does not work

| What you see | Likely reason |
| :--- | :--- |
| Every sign-in answers 503 | `SUPABASE_URL` or `SUPABASE_ANON_KEY` is missing on Render, or Supabase paused the project |
| "Could not reach the server" on every screen | `VITE_API_BASE_URL` is missing or was changed without a new build, or `CORS_ORIGIN` lacks the address of the app |
| The first request takes a minute | The free plan of Render was asleep |
| Email links open the wrong page | `APP_URL` and the Site URL in Supabase differ, or the redirect address is not listed |
| Emails do not arrive | The built-in mail of Supabase reached its limit. Set up SMTP |
| Settings do not follow the account, or deleting it fails | Migration 03 was not run |
| The assistant always answers from the library | No AI key works, or the daily total is reached. The log of the API names the reason |
| "Too many attempts" for people who did not try | `TRUST_PROXY_HOPS` is wrong |
| People still see the old version | The app waits for **Reload**. Closing all its tabs does the same |
