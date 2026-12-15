create table if not exists public.hsk_game_stats (
  user_id uuid primary key references auth.users(id) on delete cascade,
  nick text not null default 'HSK Learner' check (char_length(nick) between 1 and 40),
  xp bigint not null default 0 check (xp >= 0),
  games integer not null default 0 check (games >= 0),
  best integer not null default 0 check (best >= 0),
  hidden boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table public.hsk_game_stats enable row level security;
grant select on public.hsk_game_stats to authenticated;
grant insert, update on public.hsk_game_stats to authenticated;
create policy hsk_game_stats_read on public.hsk_game_stats for select to authenticated using (true);
create policy hsk_game_stats_insert_own on public.hsk_game_stats for insert to authenticated with check ((select auth.uid()) = user_id);
create policy hsk_game_stats_update_own on public.hsk_game_stats for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create table if not exists public.hsk_game_rooms (
  room_code text primary key check (room_code ~ '^[A-Z0-9]{6}$'),
  host_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'waiting' check (status in ('waiting','playing','finished')),
  level smallint not null default 0 check (level between 0 and 6),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '3 hours')
);
alter table public.hsk_game_rooms enable row level security;
grant select on public.hsk_game_rooms to authenticated;
grant insert, update on public.hsk_game_rooms to authenticated;
create policy hsk_game_rooms_read on public.hsk_game_rooms for select to authenticated using (expires_at > now());
create policy hsk_game_rooms_insert_host on public.hsk_game_rooms for insert to authenticated with check ((select auth.uid()) = host_id);
create policy hsk_game_rooms_update_host on public.hsk_game_rooms for update to authenticated using ((select auth.uid()) = host_id) with check ((select auth.uid()) = host_id);

create table if not exists public.hsk_game_room_players (
  room_code text not null references public.hsk_game_rooms(room_code) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  nick text not null default 'Player' check (char_length(nick) between 1 and 40),
  score integer not null default 0 check (score between 0 and 5000),
  joined_at timestamptz not null default now(),
  primary key (room_code, user_id)
);
create index if not exists hsk_game_room_players_user_idx on public.hsk_game_room_players(user_id);
alter table public.hsk_game_room_players enable row level security;
grant select on public.hsk_game_room_players to authenticated;
grant insert, update, delete on public.hsk_game_room_players to authenticated;
create policy hsk_game_room_players_read_member on public.hsk_game_room_players for select to authenticated using (
  exists (select 1 from public.hsk_game_rooms r where r.room_code = hsk_game_room_players.room_code and r.host_id = (select auth.uid()))
  or exists (select 1 from public.hsk_game_room_players me where me.room_code = hsk_game_room_players.room_code and me.user_id = (select auth.uid()))
);
create policy hsk_game_room_players_insert_self on public.hsk_game_room_players for insert to authenticated with check ((select auth.uid()) = user_id);
create policy hsk_game_room_players_update_self on public.hsk_game_room_players for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy hsk_game_room_players_delete_self on public.hsk_game_room_players for delete to authenticated using ((select auth.uid()) = user_id);

create policy hsk_game_room_realtime_read on realtime.messages for select to authenticated using (
  extension in ('broadcast','presence') and exists (
    select 1 from public.hsk_game_room_players p
    where p.user_id = (select auth.uid()) and ('hsk-room:' || p.room_code) = (select realtime.topic())
  )
);
create policy hsk_game_room_realtime_write on realtime.messages for insert to authenticated with check (
  extension in ('broadcast','presence') and exists (
    select 1 from public.hsk_game_room_players p
    where p.user_id = (select auth.uid()) and ('hsk-room:' || p.room_code) = (select realtime.topic())
  )
);
