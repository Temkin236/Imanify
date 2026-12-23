# API reference

Local address: `http://localhost:3000/api`. Answers are JSON:

```ts
{ success: true, data: ..., timestamp?: string }
{ success: false, error: string, code?: string, errorId?: string }
```

`errorId` names the line in the server log ([MONITORING.md](MONITORING.md)). `code` is `daily_limit` when a person has used the questions of the day.

Endpoints marked 🔒 need `Authorization: Bearer <token>`. The person is always taken from the token. A user id
in the request is ignored.

## Accounts

| Method and path | Body | Answer |
| :--- | :--- | :--- |
| `POST /auth/register` | `email`, `password` | A session, or a notice that the email must be confirmed |
| `POST /auth/login` | `email`, `password` | `token`, `refreshToken`, `expiresAt` (Unix seconds), `user` |
| `POST /auth/refresh` | `refreshToken` | A new session. The old refresh token stops working |
| `POST /auth/logout` | optional `everywhere: true` | Ends this session, or all of them |
| `POST /auth/forgot-password` | `email` | The same answer whether or not the account exists. Needs Supabase |
| `POST /auth/reset-password` | `password`, `accessToken`, `refreshToken` from the emailed link | A new session. Other sessions end |
| `POST /auth/change-password` 🔒 | `currentPassword`, `newPassword` | A new session. Other sessions end |
| `DELETE /auth/account` 🔒 | `password` | Deletes the account and everything in it |

Common errors: `400` missing input, `401` wrong details or expired session, `403` email not confirmed, `409` account exists,
`429` too many attempts, `503` sign-in service not configured or unavailable.

## Personal data 🔒

| Method and path | Purpose |
| :--- | :--- |
| `GET /user/profile` | Email, streak, milestones, last active date |
| `POST /user/activity` | Records today's visit and updates the streak |
| `GET /user/prayers?from=YYYY-MM-DD&to=YYYY-MM-DD` | Marked prayers, up to 400 days |
| `PUT /user/prayers/:date` | `fajr`, `dhuhr`, `asr`, `maghrib`, `isha`, all true or false |
| `GET /user/bookmarks` | Quran bookmarks with notes |
| `PUT /user/bookmarks/:surah/:ayah` | Adds or updates one. Optional `note`, up to 2000 characters |
| `DELETE /user/bookmarks/:surah/:ayah` | Removes one |
| `GET /user/state`, `PUT /user/state` | Settings and reading place (`settings`, `quranProgress`) |
| `GET /user/export` | Everything the server keeps for the person |

## Assistant

| Method and path | Purpose |
| :--- | :--- |
| `POST /chat/send` 🔒 | `conversationId`, `message`, optional `mode` |
| `POST /chat/stream` 🔒 | The same input, with the answer as it is written |
| `POST /chat/batch` 🔒 | `conversationId` and up to 10 `messages`. Each counts as one question. Not saved |
| `GET /chat/health` | `configured` or `library-only`. With a token also the providers and how their last answer went |
| `GET /chat/conversations` 🔒 | Saved conversations |
| `GET /chat/conversation/:id` 🔒 | Messages of one conversation |
| `DELETE /chat/conversation/:id` 🔒 | Deletes one conversation |
| `GET /chat/modes` | Available modes |

`/chat/send` returns `response`, `provider`, `sources` (the verses and hadith given to the model) and `unverifiedCitations` (references in
the answer that are not in the built-in library).

`/chat/stream` answers with server-sent events: `text` with a piece of the answer, then `done` with the same details as above, or `error`. An answer
that ends without `done` is not complete and is not saved.

## Public

| Method and path | Purpose |
| :--- | :--- |
| `GET /health` | Service status, and the address the server sees you at |
| `POST /client-errors` | Used by the app to report its own errors |
| `GET /quran/:surah/:ayah` | One ayah with translations |
| `GET /azkar`, `GET /azkar/:category` | Azkar |
| `GET /prayer?city=Addis%20Ababa&country=Ethiopia` | Prayer times by city |
| `GET /qibla?lat=9.03&lon=38.74` | Qibla direction |
