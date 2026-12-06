-- Applied to Supabase project nyrhcrsylkhdkzahtgnl on 2026-12-06.
-- Keep SECURITY DEFINER because these RPCs intentionally perform scoped writes
-- for authenticated users. Use an empty search_path and schema-qualified objects.

create or replace function public.claim_premium_trial()
returns date
language plpgsql
security definer
set search_path = ''
as $$
declare
  u uuid := auth.uid();
  d date;
begin
  if u is null then raise exception 'not authenticated'; end if;
  if exists (select 1 from public.premium_trials where uid = u) then
    raise exception 'trial already used';
  end if;
  if exists (select 1 from public.premium where uid = u) then
    raise exception 'already premium';
  end if;
  d := current_date + 3;
  insert into public.premium_trials(uid) values (u);
  insert into public.premium(uid, until, plan) values (u, d, 'trial');
  return d;
end
$$;

revoke all on function public.claim_premium_trial() from public, anon;
grant execute on function public.claim_premium_trial() to authenticated;

create or replace function public.join_class(p_code text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  cid uuid;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  select id into cid
  from public.classes
  where upper(code) = upper(trim(p_code));
  if cid is null then raise exception 'Class code not found'; end if;
  insert into public.class_members (class_id, uid)
  values (cid, auth.uid())
  on conflict do nothing;
  return cid;
end
$$;

revoke all on function public.join_class(text) from public, anon;
grant execute on function public.join_class(text) to authenticated;
