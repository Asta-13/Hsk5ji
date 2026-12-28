-- Солонгос хэсгийн ахиц: хэрэглэгч зөвхөн өөрийн мөрийг уншиж бичнэ.
create table if not exists public.ko_progress (
  uid uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 2000000),
  updated_at timestamptz not null default now()
);
alter table public.ko_progress enable row level security;
revoke all on public.ko_progress from anon, authenticated;
grant select, insert, update, delete on public.ko_progress to authenticated;
create policy ko_progress_own on public.ko_progress
  for all to authenticated
  using (uid = (select auth.uid()))
  with check (uid = (select auth.uid()));
