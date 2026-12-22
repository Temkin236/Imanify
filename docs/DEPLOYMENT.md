# Deployment

## 1. Supabase

Back up existing data first. Then run the SQL in `backend/prisma/migrations` in order, or `docs/supabase_schema.sql` for a new
project. Under Authentication, set the site address and choose whether new accounts must confirm their email.

## 2. API on Render

`render.yaml` describes the service. In the dashboard set `SUPABASE_URL`, `SUPABASE_ANON_KEY` and at least one AI key.
Add the address of your frontend to `CORS_ORIGIN`. Check `https://<your-api>/api/health`.

## 3. App on Vercel

Set the root directory to `frontend` and `VITE_API_BASE_URL` to `https://<your-api>/api`. `vercel.json` holds the rest.

## 4. Check the live site

- Create an account, mark a prayer and bookmark an ayah. Sign out and in again: both should still be there.
- Sign in with a second account: it must see none of the first account's data.
- Ask the assistant a question, reload, and find it under past conversations.
- Install the app, switch to airplane mode and open it.

## Going back

Redeploy the previous version in Render and Vercel. The migrations remove no data and can stay in place.
