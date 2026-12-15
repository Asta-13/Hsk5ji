-- Prevent infinite recursion: a SELECT policy must not query its own protected table.
drop policy if exists hsk_game_room_players_read_member on public.hsk_game_room_players;
create policy hsk_game_room_players_read_self
on public.hsk_game_room_players
for select
to authenticated
using ((select auth.uid()) = user_id);
