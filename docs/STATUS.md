# Project status

23 December 2026, branch `feat/imanify-production-completion`. Maintained by Temkin Abdulmelik (@Temkin236).

**Status: NOT READY for production.** The code is ready to be reviewed. The points under "Production blockers" need the owner.

"Tested" below means tested in this repository, with stand-ins for outside services unless it says otherwise. See [TESTING.md](TESTING.md).

## 1. What already existed

The redesigned app of pull request 1: Quran reader with recitation, bookmarks and notes, Azkar counters, prayer times, qibla, calendar, a simple fasting log,
the assistant without streaming, three languages, light and dark themes, offline use, and sign-in through Supabase with row level security.

## 2. What this branch completed

| Area | Now | Checked by |
| :--- | :--- | :--- |
| Account | Reset and change the password, sign out everywhere, download data, delete the account | API tests, browser tests, and one full journey on a local Supabase stack |
| Settings | Settings and reading place follow the account | Same |
| Assistant | Streaming, stopping, honest messages for cut, broken and library answers, flagged references | API and browser tests with a stand-in for the AI |
| Azkar | All 100 compared with published texts, wrong wording and counts corrected, sources shown | [AZKAR_VERIFICATION.md](AZKAR_VERIFICATION.md), and a test that keeps it in step |
| Home | Fast of the day, recorded only when confirmed, and a prayer times shortcut | Browser tests |
| Ramadan | Fasting for any Hijri month, night prayer and reading plan, last ten nights, charity | Unit and browser tests |
| Offline | Recovery from failed updates and removed files | Browser tests in Chromium |
| Languages | Arabic text for the daily hadith, Azkar titles in Arabic, draft labels | A test for missing text. No fluent review yet |
| Error reports | Problems in the app and the server get an id and reach the server log, without personal data | Unit and browser tests |
| AI costs | Daily limits for each person and for the whole app, and a time limit for each answer | Unit tests |
| Security | Secret search, security headers, updated packages, request limits | [SECURITY.md](SECURITY.md) |
| Automation | GitHub Actions for all of the above | [ci.yml](../.github/workflows/ci.yml) |

## 3. Partly complete

- **Azkar:** 10 entries are graded weak and 6 have no source. They carry a warning. Someone with knowledge must decide: [AZKAR_REVIEW.md](AZKAR_REVIEW.md).
- **Amharic and Arabic:** complete, but drafts. The sheets for reviewers are in [TRANSLATION_REVIEW.md](TRANSLATION_REVIEW.md).
- **Reminders:** they appear only while the app is open, and the app says so. What a closed app needs is in [PUSH_REMINDERS.md](PUSH_REMINDERS.md).
- **Fasting, night prayer and charity records:** kept on one device, on purpose. The data download is the only copy.
- **Assistant references:** a small library, searched by words and not by meaning.
- **Error reports:** they reach the server log. The notice to a chat channel was tested with a stand-in only. See [MONITORING.md](MONITORING.md).

## 4. Missing

- Push reminders for a closed app.
- A changed email address. For now: delete the account and make a new one.
- Daily AI limits that survive a restart of the server. They are counted in memory.

## 5. Security concerns

- **Open:** the history from before 22 December 2026 needs a cleanup. The owner has the plan. See [SECURITY.md](SECURITY.md#old-commits).
- The session token is in local storage, protected by the content security policy.

## 6. Outside services that need the owner

| Service | What is needed |
| :--- | :--- |
| Supabase | Migration 03, redirect addresses, a mail service, `SUPABASE_URL` and `SUPABASE_ANON_KEY` |
| Render | The variables in [DEPLOYMENT.md](DEPLOYMENT.md), with `APP_URL` and at least one AI key |
| Vercel | Choose one of the four projects, `VITE_API_BASE_URL`, and a new deployment. The last one GitHub recorded is from 25 September 2026 |

## 7. Tests available

Backend and frontend unit tests, browser tests in Chromium, Firefox and WebKit, accessibility checks of every screen, API tests and a browser journey against a
local Supabase stack, and optional tests that ask the real AI providers.

## 8. Tests still to write or do

- The hosted Supabase project: [checklist](SUPABASE_SETUP.md#5-checklist-for-the-hosted-project).
- The real AI providers in three languages, with keys.
- Real iPhones and Android phones, Safari itself, and a screen reader: [checklists](DEVICE_CHECKLISTS.md).

## 9. Production blockers

1. The cleanup of the old history.
2. The hosted Supabase project is not set up or tested with this version.
3. No real AI provider has been tested with this version.
4. Render and Vercel do not run this version yet. Four Vercel projects build this repository, and one must be chosen.

## 10. Recommended order

1. Go through the owner's security plan.
2. Approve or decline the history cleanup, and do it before new work starts from `main`.
3. Review and merge this branch.
4. Set up Supabase, then Render, then Vercel, and go through their checklists.
5. Find a fluent Amharic and a fluent Arabic reviewer, and someone to decide on the 16 Azkar.
6. Test on real phones.
