# Imanify (ኢማኒፋይ)

A calm companion for daily worship: Quran, azkar, prayer times, qibla, Ramadan tools, an Islamic calendar and a
source-aware AI assistant, in English, Amharic and Arabic. It installs on phones and computers and keeps working offline.

![Imanify home screen on a computer](docs/screenshots/home-desktop.jpg)

| Quran | Qibla | Azkar in Arabic | Calendar in Amharic |
| :---: | :---: | :---: | :---: |
| ![Quran reader](docs/screenshots/quran-phone.jpg) | ![Qibla compass](docs/screenshots/prayer-phone.jpg) | ![Azkar, right to left](docs/screenshots/azkar-phone-arabic.jpg) | ![Calendar, light theme](docs/screenshots/calendar-phone-amharic.jpg) |

## Features

- **Quran:** Uthmani text with Saheeh International and Amharic translations, recitation by ayah, repeat modes,
  adjustable text size, juz and surah browsing, bookmarks, notes and "continue reading".
- **Azkar:** 100 entries with daily counters. Each was compared with published texts: 84 agree with their source, 10 are in
  a source but graded weak, and 6 have none. The app shows the link and grade, and warns about the last two groups.
- **Prayer & qibla:** times from Aladhan for any place, five calculation methods, both Asr opinions, a prayer log and
  a compass. If Aladhan cannot be reached, times are calculated on the device and labelled so.
- **AI assistant:** answers use matching references from a small built-in library of verses and hadith. Citations that
  are not in the library are flagged. Answers appear as they are written and can be stopped. Conversations are saved to
  the account and can be deleted.
- **Ramadan, all year:** suhoor and iftar countdown, a fasting log for any Hijri month, night prayer with a reading plan,
  the last ten nights, and a private record of charity. The app handles no money.
- **Your account:** reset or change the password, sign out everywhere, download your data, delete the account. All of it is in Settings > Privacy and account.
- **Calendar:** Gregorian and Hijri (Umm al-Qura, adjustable by up to two days), Islamic dates and notes.
- **Everywhere:** dark and light themes, right-to-left layout, keyboard and screen-reader support, reduced motion.

## Technology

| Part | Built with |
| :--- | :--- |
| Frontend | React 19, TypeScript, Vite 6, Tailwind CSS 4, vite-plugin-pwa, adhan |
| Backend | Node.js 22, Express 4, TypeScript |
| Accounts and data | Supabase Auth and Postgres with row level security |
| AI providers | Groq, Gemini and OpenRouter, tried in turn |
| Public services | alquran.cloud, cdn.islamic.network, Aladhan, Open-Meteo |

## Structure

```
backend/
  prisma/migrations/   SQL to run in Supabase, in order
  src/controllers      Request handling
  src/services         AI providers, references, user data, prayer and qibla
  src/__tests__        Backend tests
frontend/
  src/pages            One file per screen
  src/components       Shell, dialogs and shared controls
  src/services         Quran, prayer times, Hijri dates, qibla and the API client
  src/i18n             English, Amharic and Arabic text
  src/__tests__        Frontend tests
  e2e/                 Browser tests
docs/                  See below
```

| Document | About |
| :--- | :--- |
| [Status](docs/STATUS.md) | What is done, what is missing and what blocks a release |
| [Architecture](docs/ARCHITECTURE.md), [API](docs/API_REFERENCE.md) | How it is built |
| [Supabase setup](docs/SUPABASE_SETUP.md), [deployment](docs/DEPLOYMENT.md) | Putting it online |
| [Testing](docs/TESTING.md), [device checklists](docs/DEVICE_CHECKLISTS.md) | Every check, and what a person has to try on a phone |
| [Error reports](docs/MONITORING.md) | How to find out that something broke |
| [Closed-app reminders](docs/PUSH_REMINDERS.md) | Not built yet, and what it takes |
| [Security](docs/SECURITY.md) | Protection and known limits |
| [Azkar verification](docs/AZKAR_VERIFICATION.md), [Azkar review](docs/AZKAR_REVIEW.md), [translation review](docs/TRANSLATION_REVIEW.md) | State of the religious text and the languages |

## Run it locally

You need Node.js 22.12 or newer.

```bash
git clone https://github.com/Temkin236/Imanify.git
cd Imanify

# Terminal 1: API on http://localhost:3000
cd backend
npm install
cp .env.example .env
npm run dev

# Terminal 2: app on http://localhost:3001
cd frontend
npm install
npm run dev
```

Leave `VITE_API_BASE_URL` unset for local work. The app then sends `/api` requests to port 3000.

Without Supabase settings, the development server keeps test accounts in a local file with hashed passwords, and other
account data in memory. Production refuses to sign anyone in until Supabase is configured. Without an AI key, the
assistant answers only from the built-in library.

### Supabase

Follow [the setup guide](docs/SUPABASE_SETUP.md). It says which SQL to run for a new or an existing project.

### Environment variables

| Where | Name | Needed for |
| :--- | :--- | :--- |
| Backend | `SUPABASE_URL`, `SUPABASE_ANON_KEY` | Accounts and saved data. Required in production |
| Backend | `GROQ_API_KEY`, `GEMINI_API_KEY`, `OPENROUTER_API_KEY` | AI answers. Any one is enough |
| Backend | `CORS_ORIGIN` | Comma-separated addresses that may call the API |
| Backend | `APP_URL` | Address of the app. Password reset emails lead there |
| Backend | `AI_DAILY_LIMIT_PER_PERSON`, `AI_DAILY_LIMIT_TOTAL` | Daily limits on AI use |
| Backend | `TRUST_PROXY_HOPS` | Fair limits behind the proxies of the host |
| Backend | `PORT`, `NODE_ENV`, `LOG_LEVEL` | Server basics |
| Frontend | `VITE_API_BASE_URL` | Address of the deployed API |

Everything that starts with `VITE_` is visible in the browser. Never put a secret there.

## Commands

| Command | Backend | Frontend |
| :--- | :--- | :--- |
| `npm run dev` | Start with reload | Start with reload |
| `npm test` | Tests | Tests |
| `npm run lint` | ESLint | Type check |
| `npm run build` | Compile to `dist` | Type check and build to `dist` |
| `npm start` / `npm run preview` | Run the build | Preview the build |
| `npm run test:e2e` | | Browser tests |

GitHub Actions runs all of them. [Testing](docs/TESTING.md) says what each one proves and what it does not.

## Install it as an app

Use **Install app** in the header or in Settings. On iPhone and iPad, open the site in Safari, tap Share, then **Add to Home
Screen**. Offline, the app opens with its azkar, calendar, qibla, saved prayer times and every surah opened before.

## Security

- Each request runs as the signed-in person, and row level security keeps accounts apart.
- AI keys stay on the backend. Account data is never stored by the service worker.
- Fasting and night prayer log, charity record, azkar counters, calendar notes and reflections stay on the device.
- Known limits are listed in [Security](docs/SECURITY.md).
- Please report a security problem privately to the maintainer, not in a public issue.

## A note on content

Imanify is not a scholar. AI answers can be wrong, and Hijri dates can differ by country. Ask a qualified scholar for
rulings.

## Credit

Built and maintained by [Temkin Abdulmelik (@Temkin236)](https://github.com/Temkin236).

Quran text and translations come from [alquran.cloud](https://alquran.cloud) (Tanzil Uthmani text, Saheeh International, Muhammed Sadiq
and Muhammed Sani Habib). Bundled daily verses come from [quran-json](https://github.com/risan/quran-json) (CC BY 4.0). Prayer times come
from [Aladhan](https://aladhan.com) and weather from [Open-Meteo](https://open-meteo.com).

## License

[MIT](LICENSE)
