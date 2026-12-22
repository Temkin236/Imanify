# Supabase setup

**Status:** the code and SQL are tested against a local Supabase stack (Auth, PostgREST, PostgreSQL). They have not been tested against the hosted project,
because its address and key were not available. Finish the checklist at the end before you call it working.

## 1. Before you touch the database

Take a backup: Database > Backups, or `supabase db dump`. Then look at Table Editor to see which tables exist.

## 2. Run the SQL

In the SQL editor. Do not run again what was already run.

| Your project | Run |
| :--- | :--- |
| New and empty | [`docs/supabase_schema.sql`](supabase_schema.sql), once |
| Has `profiles`, but never ran 02 | [`02_harden_supabase_schema.sql`](../backend/prisma/migrations/02_harden_supabase_schema.sql), then 03 |
| Ran 01 and 02 | [`03_user_state_and_account_deletion.sql`](../backend/prisma/migrations/03_user_state_and_account_deletion.sql) |

What each one does:

- **01** creates the tables for profiles, prayers, bookmarks and conversations, with row level security.
- **02** tightens the rules and permissions.
- **03** adds `user_state` (settings and reading place) and `delete_own_account()`, which lets people delete only themselves.

This query shows which migrations are in place:

```sql
select to_regclass('public.profiles')                                      is not null as has_01,
       to_regclass('public.user_state')                                    is not null as has_03,
       to_regprocedure('public.delete_own_account()')                      is not null as has_deletion;
```

This one must return no rows. Each row would be a table without row level security:

```sql
select tablename from pg_tables where schemaname = 'public' and not rowsecurity;
```

## 3. Authentication settings

| Setting | Value |
| :--- | :--- |
| URL Configuration > Site URL | The address of the app, for example `https://imanify.vercel.app` |
| URL Configuration > Redirect URLs | The same address followed by `/**` |
| Providers > Email > Confirm email | On |
| Providers > Email > Minimum password length | 8 or more |
| Emails > SMTP | Your own mail service. The built-in one sends only a few messages an hour and is meant for trying things out |

`APP_URL` on Render must be the same address as the Site URL, or the links in the emails lead to the wrong place.

## 4. Keys

Project Settings > API gives two values for Render:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY` (public, row level security applies)

Leave `SUPABASE_SERVICE_ROLE_KEY` empty. It skips row level security and nothing needs it. Never put any key in the frontend.

## 5. Checklist for the hosted project

- [ ] Register with a real address. The confirmation email arrives and its link opens the app.
- [ ] Mark a prayer, bookmark an ayah and ask the assistant something. Sign out and in: all three are there.
- [ ] A second account sees none of it.
- [ ] Change the Hijri adjustment on one device and open the app on another: it follows.
- [ ] Ask for a password reset. The link opens the form, the new password works, the old one does not.
- [ ] "Sign out everywhere" signs out a second device within the hour.
- [ ] Download the data and read the file.
- [ ] Delete the second account. Its row is gone under Authentication > Users, and signing in fails.

To run the automated version against a throwaway project, see [TESTING.md](TESTING.md). Never point the tests at the production project: they create and delete accounts.
