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

-- One shared campaign catalogue: Clipadi's campaign manager publishes campaigns,
-- while signed-in users can select them for their own clips.
create table if not exists public.clipadi_campaigns (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'Other',
  start_date date,
  end_date date,
  rate_per_1000 numeric not null default 0 check (rate_per_1000 >= 0),
  status text not null default 'Active' check (status in ('Active', 'Paused', 'Ended')),
  created_at timestamptz not null default now()
);
alter table public.clipadi_campaigns enable row level security;
grant select, insert, update, delete on public.clipadi_campaigns to authenticated;
drop policy if exists "Signed-in users can view campaigns" on public.clipadi_campaigns;
create policy "Signed-in users can view campaigns"
on public.clipadi_campaigns for select to authenticated
using (true);
drop policy if exists "Clipadi campaign manager can add campaigns" on public.clipadi_campaigns;
create policy "Clipadi campaign manager can add campaigns"
on public.clipadi_campaigns for insert to authenticated
with check (lower(coalesce(auth.jwt()->>'email', '')) = 'shashankkotian139@gmail.com');
drop policy if exists "Clipadi campaign manager can edit campaigns" on public.clipadi_campaigns;
create policy "Clipadi campaign manager can edit campaigns"
on public.clipadi_campaigns for update to authenticated
using (lower(coalesce(auth.jwt()->>'email', '')) = 'shashankkotian139@gmail.com')
with check (lower(coalesce(auth.jwt()->>'email', '')) = 'shashankkotian139@gmail.com');
drop policy if exists "Clipadi campaign manager can delete campaigns" on public.clipadi_campaigns;
create policy "Clipadi campaign manager can delete campaigns"
on public.clipadi_campaigns for delete to authenticated
using (lower(coalesce(auth.jwt()->>'email', '')) = 'shashankkotian139@gmail.com');

-- Shared video leaderboard. Each signed-in account can publish only its own clips;
-- all signed-in users can read the public leaderboard fields. Email is not stored.
create table if not exists public.clipadi_leaderboard (
  user_id uuid not null references auth.users(id) on delete cascade,
  clip_id text not null,
  creator text not null,
  title text not null,
  channel text not null,
  url text not null,
  published_date date,
  views bigint not null default 0 check (views >= 0),
  earnings numeric not null default 0 check (earnings >= 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, clip_id)
);
create index if not exists clipadi_leaderboard_views_idx
on public.clipadi_leaderboard (views desc, updated_at desc);
alter table public.clipadi_leaderboard enable row level security;
grant select, insert, update, delete on public.clipadi_leaderboard to authenticated;
drop policy if exists "Signed-in users can view leaderboard" on public.clipadi_leaderboard;
create policy "Signed-in users can view leaderboard"
on public.clipadi_leaderboard for select to authenticated using (true);
drop policy if exists "Users manage own leaderboard clips" on public.clipadi_leaderboard;
create policy "Users manage own leaderboard clips"
on public.clipadi_leaderboard for all to authenticated
using (auth.uid() = user_id) with check (auth.uid() = user_id);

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
