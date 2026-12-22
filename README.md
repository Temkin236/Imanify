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
- **Azkar:** daily counters by category. Entries compared with their source show a link and grade. The others are labelled
  "not yet checked".
- **Prayer & qibla:** times from Aladhan for any place, five calculation methods, both Asr opinions, a prayer log and
  a compass. If Aladhan cannot be reached, times are calculated on the device and labelled so.
- **AI assistant:** answers use matching references from a small built-in library of verses and hadith. Citations that
  are not in the library are flagged. Conversations are saved to the account and can be deleted.
- **Ramadan:** suhoor and iftar countdown, a private fasting log and reading goals.
- **Calendar:** Gregorian and Hijri (Umm al-Qura, adjustable by up to two days), Islamic dates and notes.
- **Everywhere:** dark and light themes, right-to-left layout, keyboard and screen-reader support, reduced motion.

## Technology

| Part | Built with |
| :--- | :--- |
| Frontend | React 19, TypeScript, Vite 6, Tailwind CSS 4, vite-plugin-pwa, adhan |
| Backend | Node.js 20+, Express 4, TypeScript |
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
docs/                  Architecture, API, deployment and screenshots
```

More detail: [architecture](docs/ARCHITECTURE.md) · [API](docs/API_REFERENCE.md) · [deployment](docs/DEPLOYMENT.md)

## Run it locally

You need Node.js 20 or newer.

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

1. Create a project at [supabase.com](https://supabase.com).
2. In the SQL editor run [`docs/supabase_schema.sql`](docs/supabase_schema.sql). If you already ran the first migration, run only
   [`02_harden_supabase_schema.sql`](backend/prisma/migrations/02_harden_supabase_schema.sql).
3. Set `SUPABASE_URL` and `SUPABASE_ANON_KEY` for the backend.

### Environment variables

| Where | Name | Needed for |
| :--- | :--- | :--- |
| Backend | `SUPABASE_URL`, `SUPABASE_ANON_KEY` | Accounts and saved data. Required in production |
| Backend | `GROQ_API_KEY`, `GEMINI_API_KEY`, `OPENROUTER_API_KEY` | AI answers. Any one is enough |
| Backend | `CORS_ORIGIN` | Comma-separated addresses that may call the API |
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

The tests need no network. The row level security tests run the real SQL in an embedded Postgres with a stand-in for
Supabase's own tables. They do not replace a check against your Supabase project.

## Install it as an app

Use **Install app** in the header or in Settings. On iPhone and iPad, open the site in Safari, tap Share, then **Add to Home
Screen**. Offline, the app opens with its azkar, calendar, qibla, saved prayer times and every surah opened before.

## Security

- Each request runs as the signed-in person, and row level security keeps accounts apart.
- AI keys stay on the backend. Account data is never stored by the service worker.
- Fasting log, azkar counters, calendar notes and reflections stay on the device.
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
