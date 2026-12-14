-- band8: one table for finished essays and type-along sessions.
-- Each row belongs to one signed-in user, and row-level security makes sure
-- people can only read and change their own rows.
-- Run this once in Supabase: SQL Editor > New query > paste > Run.

create table if not exists public.records (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null default 'essay',          -- 'essay' or 'type'
  at timestamptz not null default now(),
  data jsonb not null                          -- the full record saved by the app
);

create index if not exists records_user_at_idx on public.records (user_id, at desc);

alter table public.records enable row level security;

drop policy if exists "read own records" on public.records;
drop policy if exists "add own records" on public.records;
drop policy if exists "change own records" on public.records;
drop policy if exists "delete own records" on public.records;

create policy "read own records" on public.records
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "add own records" on public.records
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "change own records" on public.records
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "delete own records" on public.records
  for delete to authenticated using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.records to authenticated;
