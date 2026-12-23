-- ====================================================================
-- IMANIFY: SUPABASE POSTGRESQL PRODUCTION SCHEMA MIGRATION
-- Enables Row Level Security (RLS), User Profiles, Prayer Tracking,
-- Quran Bookmarks, and Persistent AI Chat Sessions.
-- ====================================================================

-- 1. PROFILES TABLE (Linked 1-to-1 with auth.users)
create table if not exists public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  email text not null,
  streak integer default 0 not null,
  achievements text[] default '{}' not null,
  last_active_date timestamptz default now() not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Enable RLS for profiles
alter table public.profiles enable row level security;

-- Profiles Policies
create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- 2. PRAYER TRACKING TABLE
create table if not exists public.prayer_tracking (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  date date not null default current_date,
  fajr boolean default false not null,
  dhuhr boolean default false not null,
  asr boolean default false not null,
  maghrib boolean default false not null,
  isha boolean default false not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  constraint unique_user_date unique(user_id, date)
);

create index if not exists idx_prayer_tracking_user_date on public.prayer_tracking(user_id, date);

-- Enable RLS for prayer tracking
alter table public.prayer_tracking enable row level security;

create policy "Users can view own prayer records"
  on public.prayer_tracking for select
  using (auth.uid() = user_id);

create policy "Users can insert own prayer records"
  on public.prayer_tracking for insert
  with check (auth.uid() = user_id);

create policy "Users can update own prayer records"
  on public.prayer_tracking for update
  using (auth.uid() = user_id);

create policy "Users can delete own prayer records"
  on public.prayer_tracking for delete
  using (auth.uid() = user_id);

-- 3. QURAN BOOKMARKS TABLE
create table if not exists public.quran_bookmarks (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  surah integer not null check (surah between 1 and 114),
  ayah integer not null check (ayah >= 1),
  note text,
  created_at timestamptz default now() not null,
  constraint unique_user_surah_ayah unique(user_id, surah, ayah)
);

create index if not exists idx_bookmarks_user on public.quran_bookmarks(user_id);

-- Enable RLS for Quran Bookmarks
alter table public.quran_bookmarks enable row level security;

create policy "Users can view own bookmarks"
  on public.quran_bookmarks for select
  using (auth.uid() = user_id);

create policy "Users can insert own bookmarks"
  on public.quran_bookmarks for insert
  with check (auth.uid() = user_id);

create policy "Users can update own bookmarks"
  on public.quran_bookmarks for update
  using (auth.uid() = user_id);

create policy "Users can delete own bookmarks"
  on public.quran_bookmarks for delete
  using (auth.uid() = user_id);

-- 4. CHAT CONVERSATIONS TABLE
create table if not exists public.conversations (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  mode text default 'islamic' not null,
  title text default 'Islamic Guidance',
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

create index if not exists idx_conversations_user on public.conversations(user_id);

-- Enable RLS for Conversations
alter table public.conversations enable row level security;

create policy "Users can view own conversations"
  on public.conversations for select
  using (auth.uid() = user_id);

create policy "Users can manage own conversations"
  on public.conversations for all
  using (auth.uid() = user_id);

-- 5. CHAT MESSAGES TABLE
create table if not exists public.chat_messages (
  id uuid default gen_random_uuid() primary key,
  conversation_id text references public.conversations(id) on delete cascade not null,
  role text not null check (role in ('user', 'assistant', 'system')),
  content text not null,
  tokens_used integer default 0,
  provider text,
  created_at timestamptz default now() not null
);

create index if not exists idx_messages_conversation on public.chat_messages(conversation_id);

-- Enable RLS for Messages
alter table public.chat_messages enable row level security;

create policy "Users can view messages in own conversations"
  on public.chat_messages for select
  using (
    exists (
      select 1 from public.conversations
      where public.conversations.id = public.chat_messages.conversation_id
      and public.conversations.user_id = auth.uid()
    )
  );

create policy "Users can insert messages in own conversations"
  on public.chat_messages for insert
  with check (
    exists (
      select 1 from public.conversations
      where public.conversations.id = public.chat_messages.conversation_id
      and public.conversations.user_id = auth.uid()
    )
  );

create policy "Users can delete messages in own conversations"
  on public.chat_messages for delete
  using (
    exists (
      select 1 from public.conversations
      where public.conversations.id = public.chat_messages.conversation_id
      and public.conversations.user_id = auth.uid()
    )
  );

-- 6. AUTOMATIC USER PROFILE TRIGGER
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, streak, achievements, last_active_date)
  values (new.id, new.email, 0, array[]::text[], now())
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

-- Drop existing trigger if present to ensure clean idempotency
drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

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
