-- Security audit follow-up (2026-12-22):
-- 1) Fix infinite recursion (42P17) in hsk_game_room_players SELECT policy and Realtime policies.
-- 2) Enforce hidden flag on hsk_game_stats reads.
-- 3) Restrict hsk_game_room_players joins to waiting/unexpired rooms (or host).
-- 4) Expose boolean-only public.is_premium_enabled() RPC for Cloudflare Worker without exposing payment details in public.site.
-- 5) Require HTTPS endpoints on public.push_subs (NOT VALID so existing rows do not block migration).

-- 1) Membership helper avoids self-referencing RLS recursion on hsk_game_room_players.
create or replace function public.is_game_room_member(p_room_code text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null and (
    exists (
      select 1 from public.hsk_game_rooms r
      where r.room_code = p_room_code and r.host_id = auth.uid()
    )
    or exists (
      select 1 from public.hsk_game_room_players p
      where p.room_code = p_room_code and p.user_id = auth.uid()
    )
  );
$$;

revoke all on function public.is_game_room_member(text) from public, anon;
grant execute on function public.is_game_room_member(text) to authenticated;

drop policy if exists hsk_game_room_players_read_member on public.hsk_game_room_players;
create policy hsk_game_room_players_read_member on public.hsk_game_room_players
  for select to authenticated
  using ((select public.is_game_room_member(hsk_game_room_players.room_code)));

drop policy if exists hsk_game_room_players_insert_self on public.hsk_game_room_players;
create policy hsk_game_room_players_insert_self on public.hsk_game_room_players
  for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.hsk_game_rooms r
      where r.room_code = hsk_game_room_players.room_code
        and r.expires_at > now()
        and (r.status = 'waiting' or r.host_id = (select auth.uid()))
    )
  );

drop policy if exists hsk_game_room_realtime_read on realtime.messages;
create policy hsk_game_room_realtime_read on realtime.messages
  for select to authenticated
  using (
    extension in ('broadcast','presence')
    and (select realtime.topic()) like 'hsk-room:%'
    and (select public.is_game_room_member(substring((select realtime.topic()) from 10)))
  );

drop policy if exists hsk_game_room_realtime_write on realtime.messages;
create policy hsk_game_room_realtime_write on realtime.messages
  for insert to authenticated
  with check (
    extension in ('broadcast','presence')
    and (select realtime.topic()) like 'hsk-room:%'
    and (select public.is_game_room_member(substring((select realtime.topic()) from 10)))
  );

-- 2) Respect hidden flag on leaderboard reads (users can still read their own row).
drop policy if exists hsk_game_stats_read on public.hsk_game_stats;
create policy hsk_game_stats_read on public.hsk_game_stats
  for select to authenticated
  using (hidden = false or user_id = (select auth.uid()));

-- 3) Boolean-only RPC for Cloudflare Worker to check if Premium gate is enabled
-- without granting anon access to payment instructions inside public.site.notice.
create or replace function public.is_premium_enabled()
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  raw text;
  cfg jsonb;
begin
  select s.notice into raw from public.site s where s.id = 'prem';
  if raw is null or btrim(raw) = '' then
    return false;
  end if;
  cfg := raw::jsonb;
  return coalesce((cfg->>'on')::boolean, false);
exception
  when others then
    -- Fail closed if JSON is malformed.
    return true;
end
$$;

revoke all on function public.is_premium_enabled() from public;
grant execute on function public.is_premium_enabled() to anon, authenticated;

-- 4) Require HTTPS for Web Push endpoints (defense-in-depth).
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'push_subs_endpoint_https_chk'
      and conrelid = 'public.push_subs'::regclass
  ) then
    alter table public.push_subs
      add constraint push_subs_endpoint_https_chk
      check (endpoint ~ '^https://') not valid;
  end if;
end $$;
