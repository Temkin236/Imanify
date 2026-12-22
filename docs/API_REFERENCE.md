# API reference

Local address: `http://localhost:3000/api`. Answers are JSON:

```ts
{ success: true, data: ..., timestamp?: string }
{ success: false, error: string }
```

Endpoints marked 🔒 need `Authorization: Bearer <token>`. The person is always taken from the token. A user id
in the request is ignored.

## Accounts

| Method and path | Body | Answer |
| :--- | :--- | :--- |
| `POST /auth/register` | `email`, `password` | A session, or a notice that the email must be confirmed |
| `POST /auth/login` | `email`, `password` | `token`, `refreshToken`, `expiresAt` (Unix seconds), `user` |
| `POST /auth/refresh` | `refreshToken` | A new session. The old refresh token stops working |
| `POST /auth/logout` | | Ends the session |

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

## Assistant

| Method and path | Purpose |
| :--- | :--- |
| `POST /chat/send` 🔒 | `conversationId`, `message`, optional `mode` |
| `GET /chat/conversations` 🔒 | Saved conversations |
| `GET /chat/conversation/:id` 🔒 | Messages of one conversation |
| `DELETE /chat/conversation/:id` 🔒 | Deletes one conversation |
| `GET /chat/modes` | Available modes |

`/chat/send` returns `response`, `provider`, `sources` (the verses and hadith given to the model) and `unverifiedCitations` (references in
the answer that are not in the built-in library).

## Public

| Method and path | Purpose |
| :--- | :--- |
| `GET /health` | Service status |
| `GET /quran/:surah/:ayah` | One ayah with translations |
| `GET /azkar`, `GET /azkar/:category` | Azkar |
| `GET /prayer?city=Addis%20Ababa&country=Ethiopia` | Prayer times by city |
| `GET /qibla?lat=9.03&lon=38.74` | Qibla direction |
