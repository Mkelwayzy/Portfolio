-- Run once in the Supabase SQL Editor (project anvadgrhanqewgxygisg).
-- Stores passkey PUBLIC keys and one-time challenges. Only the service role (the edge function) can touch them.
create table if not exists public.admin_passkeys (
  credential_id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  public_key text not null,
  alg integer not null,
  counter bigint not null default 0,
  transports text[],
  label text,
  created_at timestamptz not null default now(),
  last_used_at timestamptz
);
create table if not exists public.admin_passkey_challenges (
  challenge text primary key,
  kind text not null check (kind in ('reg','auth')),
  user_id uuid,
  expires_at timestamptz not null
);
alter table public.admin_passkeys enable row level security;
alter table public.admin_passkey_challenges enable row level security;
revoke all on public.admin_passkeys from public, anon, authenticated;
revoke all on public.admin_passkey_challenges from public, anon, authenticated;
