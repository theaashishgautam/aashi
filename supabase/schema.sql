-- Run this once in your free Supabase SQL Editor (https://supabase.com)
-- Enables cross-device sync (Windows <-> Android) and 24/7 FCM push token storage.

create table if not exists public.aashi_sync_state (
  profile_key text primary key,
  state_json jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.aashi_device_tokens (
  token text primary key,
  profile_key text not null,
  platform text not null check (platform in ('android', 'windows', 'web')),
  updated_at timestamptz not null default now()
);

-- Enable Row Level Security
alter table public.aashi_sync_state enable row level security;
alter table public.aashi_device_tokens enable row level security;

-- Personal single-user policies (uses your secret profile_key configured in aashi Settings)
-- For multi-user production apps, switch to Supabase Auth (auth.uid()).
drop policy if exists "aashi_sync_state_all" on public.aashi_sync_state;
create policy "aashi_sync_state_all"
  on public.aashi_sync_state
  for all
  using (true)
  with check (true);

drop policy if exists "aashi_device_tokens_all" on public.aashi_device_tokens;
create policy "aashi_device_tokens_all"
  on public.aashi_device_tokens
  for all
  using (true)
  with check (true);
