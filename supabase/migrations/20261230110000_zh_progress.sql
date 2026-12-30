-- Хятад хэлний зам, картын ахиц: хэрэглэгч зөвхөн өөрийн мөрийг уншиж бичнэ.
create table if not exists public.zh_progress (
  uid uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 2000000),
  updated_at timestamptz not null default now()
);
alter table public.zh_progress enable row level security;
revoke all on public.zh_progress from anon, authenticated;
grant select, insert, update, delete on public.zh_progress to authenticated;
create policy zh_progress_own on public.zh_progress
  for all to authenticated
  using (uid = (select auth.uid()))
  with check (uid = (select auth.uid()));
