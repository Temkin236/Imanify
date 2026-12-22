-- ====================================================================
-- IMANIFY: READING PLACE, SETTINGS AND ACCOUNT DELETION.
-- Run after 02_harden_supabase_schema.sql.
-- Safe to run more than once. Deletes no data.
-- ====================================================================

-- 1. One row per person: where they stopped reading, and their settings.
create table if not exists public.user_state (
  user_id uuid references auth.users(id) on delete cascade primary key,
  quran_progress jsonb,
  settings jsonb,
  updated_at timestamptz default now() not null
);

alter table public.user_state enable row level security;

drop policy if exists "Users can view own state" on public.user_state;
create policy "Users can view own state"
  on public.user_state for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own state" on public.user_state;
create policy "Users can insert own state"
  on public.user_state for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own state" on public.user_state;
create policy "Users can update own state"
  on public.user_state for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

revoke all on public.user_state from anon;
grant select, insert, update on public.user_state to authenticated;

-- 2. Lets a signed-in person delete their own account, and nobody else's.
--    Every table above refers to auth.users with "on delete cascade", so their
--    records go with it. No service-role key is needed on the server.
create or replace function public.delete_own_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_own_account() from public, anon;
grant execute on function public.delete_own_account() to authenticated;
