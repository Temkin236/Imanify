# Error reports

How to find out that something broke, and what a report does and does not contain. No paid service is used.

## Where reports appear

In the log of the API: Render > your service > **Logs**. Each report is one line of JSON. Search for `"level":"error"`, or for the id.

```json
{"level":"error","id":"3f9a12bc","at":"2026-12-23T10:19:54.348Z","area":"app","name":"TypeError","message":"x is undefined","screen":"calendar","release":"591d443","stack":["at f (index-abc.js:1:2)"]}
```

| `area` | What broke |
| :--- | :--- |
| `app` | The app in someone's browser. `screen` and `release` (the commit) say where |
| `server` | A request the API could not handle. `route` says which one |
| `database: ...` | Supabase refused or failed. Often a missing migration |
| `assistant` | An answer broke off |
| `account deletion` | Migration 03 is missing, or the database refused |
| `server start`, `server crash` | The API stopped. Render starts it again |

When a screen breaks, the person sees the same id as "Error code". Ask for it.

AI providers that refuse or time out are ordinary, so they are a plain line such as `[AIService] Groq: rate_limited (HTTP 429)`.

## What a report never contains

Request bodies, headers, questions, answers, notes and full addresses are never read for a report. Email addresses, tokens, passwords, long ids and longer quoted text are
removed from error messages. Tests check this. Removing text by pattern is not perfect, so keep the log private too.

## Settings

| Where | Variable | Default | Effect |
| :--- | :--- | :--- | :--- |
| Render | `CLIENT_ERROR_REPORTS` | on | `off` ignores reports from browsers |
| Render | `ERROR_WEBHOOK_URL` | empty | Sends a short notice to a Slack or Discord channel |
| Vercel | `VITE_ERROR_REPORTS` | on | `off` stops the app from sending them |

Browsers send at most 5 reports per visit, and each address at most 20 in ten minutes. Notices are limited to 20 an hour, and the same problem is not repeated within ten minutes.

## Getting a notice (optional, free)

1. Discord: Channel settings > Integrations > Webhooks > New Webhook > Copy URL. Slack: create an app with **Incoming Webhooks** and copy its URL.
2. Render > Environment: add `ERROR_WEBHOOK_URL` with that address. It works like a password, so put it nowhere else.
3. To try it, stop the database access of a test copy, or send one report yourself:
   `curl -X POST https://<your-api>/api/client-errors -H "Content-Type: application/json" -d '{"message":"test notice"}'`

The notice was tested with a stand-in, not with a real Slack or Discord channel.

## Limits

- Render keeps logs only for a limited time, which depends on the plan. There is no history, grouping or graph.
- A phone that is offline sends nothing, and the report is not kept for later.
- A server that is down cannot report that. A free uptime check on `/api/health` covers this case.
- A service such as Sentry would add grouping and history. It has a free plan and paid plans, and it would receive data about visitors. That needs the owner's decision.
