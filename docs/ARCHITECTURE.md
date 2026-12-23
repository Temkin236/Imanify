# Architecture

```
Browser (React, installable)
  ├─ alquran.cloud, cdn.islamic.network   Quran text and recitation
  ├─ Aladhan                              prayer times, with on-device calculation as backup
  ├─ Open-Meteo                           weather and city search
  └─ Imanify API (Express)
       ├─ Supabase Auth and Postgres      accounts and personal data
       └─ Groq, Gemini, OpenRouter        AI answers, tried in turn
```

## Frontend

- **Routing** is a small module, `src/lib/router.tsx`. Screens live at `/?tab=<name>`, so links and app shortcuts are stable.
- **State** lives in three contexts: session, preferences, and worship (prayer times, prayers, bookmarks, azkar).
- **Device data** goes through `useStored`. Personal entries are keyed by account id.
- **Text** is in `src/i18n`. TypeScript and a test keep the three languages complete. Amharic and Arabic load when used.
- **Colours** are CSS variables in `src/index.css`, with a dark and a light set.
- **Service worker:** the app's own files are precached and public Quran text is kept once opened. API responses are never
  cached. A new version waits until the person chooses to reload. A file that a new deployment removed leads to one reload.

## Backend

- **Sessions:** Supabase issues access and refresh tokens. The backend checks the token and never trusts a user id from the
  request body. Development without Supabase uses signed tokens and scrypt password hashes.
- **Personal data** goes through `services/userData`. In Supabase each query carries the person's own token, so
  row level security applies.
- **Assistant:** `ragService` finds references by matching words, not by meaning. If nothing matches it adds
  no references. `citationCheck` lists citations in an answer that are not in the library.
- **Streaming:** `/chat/stream` sends the answer as server-sent events. Closing the connection cancels the request to the provider.
  The next provider is asked only while nothing has been sent, and an answer that breaks off is not saved.
- **Limits:** separate rate limits for sign-in, chat and general requests.

## Data kept per place

| Account (Supabase) | Device only |
| :--- | :--- |
| Email, streak, milestones | Azkar counters |
| Marked prayers | Fasting, night prayer and charity records, page goals |
| Quran bookmarks and notes | Calendar notes and reflections |
| Assistant conversations | Place, reminders, saved prayer times |
| Settings and reading place | |
