-- Clipadi Manager cloud schema for Supabase
-- Run this in Supabase Dashboard > SQL Editor.
create table if not exists public.clipadi_workspace (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null default '{"clips":[],"campaigns":[]}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.clipadi_workspace enable row level security;
drop policy if exists "Users can read own Clipadi workspace" on public.clipadi_workspace;
create policy "Users can read own Clipadi workspace"
on public.clipadi_workspace for select to authenticated
using (auth.uid() = user_id);
drop policy if exists "Users can insert own Clipadi workspace" on public.clipadi_workspace;
create policy "Users can insert own Clipadi workspace"
on public.clipadi_workspace for insert to authenticated
with check (auth.uid() = user_id);
drop policy if exists "Users can update own Clipadi workspace" on public.clipadi_workspace;
create policy "Users can update own Clipadi workspace"
on public.clipadi_workspace for update to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- Google OAuth refresh tokens are accessed only by the youtube-oauth Edge Function.
create table if not exists public.clipadi_youtube_connections (
  user_id uuid not null references auth.users(id) on delete cascade,
  slot smallint not null check (slot between 1 and 4),
  refresh_token_cipher text not null,
  connected_at timestamptz not null default now(),
  primary key (user_id, slot)
);
alter table public.clipadi_youtube_connections enable row level security;
revoke all on public.clipadi_youtube_connections from anon, authenticated;

create table if not exists public.clipadi_youtube_oauth_states (
  state text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  slot smallint not null check (slot between 1 and 4),
  return_to text not null,
  expires_at timestamptz not null
);
alter table public.clipadi_youtube_oauth_states enable row level security;
revoke all on public.clipadi_youtube_oauth_states from anon, authenticated;
