-- ====================================================================
-- IMANIFY: SCHEMA HARDENING. Run after 01_initial_supabase_schema.sql.
-- Safe to run more than once. Deletes no data.
-- ====================================================================

-- 1. The sign-up trigger runs with elevated rights, so pin its search path.
--    Without this, a table in another schema could be picked up by name.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, coalesce(new.email, ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function public.handle_new_user() from public;

-- 2. Create the profile of anyone who signed up before the trigger existed.
insert into public.profiles (id, email)
select id, coalesce(email, '') from auth.users
on conflict (id) do nothing;

-- 3. Signed-in users reach the tables through RLS. Anonymous visitors have no
--    reason to reach them at all.
revoke all on
  public.profiles, public.prayer_tracking, public.quran_bookmarks,
  public.conversations, public.chat_messages
from anon;

grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on
  public.prayer_tracking, public.quran_bookmarks, public.conversations
to authenticated;
grant select, insert, delete on public.chat_messages to authenticated;

-- 4. The conversation list is read newest first.
create index if not exists idx_conversations_user_updated
  on public.conversations (user_id, updated_at desc);
