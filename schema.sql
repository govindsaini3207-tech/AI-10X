-- AI 10X V1.2 — Supabase SQL Editor में एक बार चलाएँ.
create extension if not exists pgcrypto;

create table if not exists public.chats (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'New chat',
  messages jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.chats enable row level security;

-- Safe to re-run: recreate policies with the intended ownership rules.
drop policy if exists "read own chats" on public.chats;
drop policy if exists "insert own chats" on public.chats;
drop policy if exists "update own chats" on public.chats;
drop policy if exists "delete own chats" on public.chats;

create policy "read own chats" on public.chats
  for select to authenticated using (auth.uid() = user_id);
create policy "insert own chats" on public.chats
  for insert to authenticated with check (auth.uid() = user_id);
create policy "update own chats" on public.chats
  for update to authenticated using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
create policy "delete own chats" on public.chats
  for delete to authenticated using (auth.uid() = user_id);

create index if not exists chats_user_updated_idx
  on public.chats (user_id, updated_at desc);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists chats_touch_updated_at on public.chats;
create trigger chats_touch_updated_at
before update on public.chats
for each row execute procedure public.touch_updated_at();

-- Optional: authenticated users can only access their own rows through RLS.
