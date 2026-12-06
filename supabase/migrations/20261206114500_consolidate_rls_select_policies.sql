-- Applied to Supabase project nyrhcrsylkhdkzahtgnl on 2026-12-06.
-- Split admin ALL policies into INSERT/UPDATE/DELETE so SELECT is evaluated
-- only through the dedicated visibility policy. Admin access is preserved.
-- Wrap stable admin checks in a scalar subquery for initPlan evaluation.

drop policy if exists classes_admin on public.classes;
create policy classes_admin_insert on public.classes
  for insert to authenticated with check ((select public.is_admin()));
create policy classes_admin_update on public.classes
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy classes_admin_delete on public.classes
  for delete to authenticated using ((select public.is_admin()));
drop policy if exists classes_read on public.classes;
create policy classes_read on public.classes
  for select to authenticated using (
    (select public.is_admin()) or exists (
      select 1 from public.class_members m
      where m.class_id = classes.id and m.uid = (select auth.uid())
    )
  );

drop policy if exists gram_edits_admin on public.gram_edits;
create policy gram_edits_admin_insert on public.gram_edits
  for insert to authenticated with check ((select public.is_admin()));
create policy gram_edits_admin_update on public.gram_edits
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy gram_edits_admin_delete on public.gram_edits
  for delete to authenticated using ((select public.is_admin()));

drop policy if exists hsk_edits_admin on public.hsk_edits;
create policy hsk_edits_admin_insert on public.hsk_edits
  for insert to authenticated with check ((select public.is_admin()));
create policy hsk_edits_admin_update on public.hsk_edits
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy hsk_edits_admin_delete on public.hsk_edits
  for delete to authenticated using ((select public.is_admin()));

drop policy if exists site_admin on public.site;
create policy site_admin_insert on public.site
  for insert to authenticated with check ((select public.is_admin()));
create policy site_admin_update on public.site
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy site_admin_delete on public.site
  for delete to authenticated using ((select public.is_admin()));

drop policy if exists tasks_admin on public.tasks;
create policy tasks_admin_insert on public.tasks
  for insert to authenticated with check ((select public.is_admin()));
create policy tasks_admin_update on public.tasks
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy tasks_admin_delete on public.tasks
  for delete to authenticated using ((select public.is_admin()));
drop policy if exists tasks_read on public.tasks;
create policy tasks_read on public.tasks
  for select to authenticated using (
    (select public.is_admin()) or exists (
      select 1 from public.class_members m
      where m.class_id = tasks.class_id and m.uid = (select auth.uid())
    )
  );
