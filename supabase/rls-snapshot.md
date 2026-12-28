# RLS snapshot (2026-12-02, project nyrhcrsylkhdkzahtgnl)

Production DB-ээс `pg_policy`-оор уншсан. Бүх 15 хүснэгтэд RLS **идэвхтэй**. `anon` зөвхөн `media` уншина.

| Хүснэгт | Уншина | Бичнэ |
|---|---|---|
| admins | өөрөө (uid) | **policy байхгүй** → хэрэглэгч өөрийгөө админ болгож чадахгүй |
| profiles | өөрийнх, админ, `hidden` биш бүх мөр | insert/update өөрийнх (+админ update), delete админ |
| premium | өөрийнх, админ | зөвхөн админ; trial нь `claim_premium_trial()` (security definer) |
| premium_requests | өөрийнх, админ | insert өөрийнх & `status='pending'`; update/delete админ |
| premium_trials | өөрийнх, админ | зөвхөн функцээр |
| push_subs | өөрийнх | өөрийнх |
| words | **бүх нэвтэрсэн хэрэглэгч** | өөрийнх (delete: +админ) |
| classes, class_members, tasks | гишүүн / админ | админ (`join_class()` функцээр нэгдэнэ) |
| task_done | өөрийнх, админ | өөрийнх, зөвхөн өөрийн ангийн даалгавар |
| site, hsk_edits, gram_edits | бүх нэвтэрсэн | админ |
| media | anon + authenticated | админ |

## Анхаарах зүйл
- `words` болон `profiles.data` нь бусад нэвтэрсэн хэрэглэгчдэд уншигдана (тэргүүлэгчдийн жагсаалтад хэрэгтэй). Хувийн мэдээлэл (жишээ нь шалгалтын огноо) хадгалахгүй байх нь дээр.
- Advisor: `claim_premium_trial`, `is_admin`, `join_class` нь `authenticated`-д RPC-ээр дуудагдана. Зориудын.
- Advisor: **Leaked password protection унтраалттай** → Supabase Dashboard › Authentication › Password security-ээс асаа.

## Function hardening follow-up (2026-12-06)

Verified against the live Supabase project after migration `20261206111452_harden_security_definer_search_paths`:

- `public.claim_premium_trial()` and `public.join_class(text)` retain their intentional authenticated RPC behavior, but now use `SET search_path = ''` and schema-qualified table references.
- Both functions explicitly revoke execution from `PUBLIC` and `anon`, and grant it only to `authenticated`.
- `public.is_admin()` was already using an empty search path and a schema-qualified `public.admins` reference; it was not changed.
- Live privilege verification confirmed: `anon` cannot execute any of the three functions; `authenticated` can execute them as intended.
- Supabase still reports a SECURITY DEFINER linter warning for authenticated-callable functions. This is expected for these intentionally exposed RPCs; review their bodies and grants rather than blindly revoking authenticated access and breaking trial/class joining.
- Leaked password protection remains disabled. Supabase documents this setting as available on the Pro plan and above; the current organization is on the Free plan, so treat this as a plan/operations follow-up, not a code change.

The duplicate `words` index and repeated permissive SELECT policies are separate performance findings and have not been changed.

## Index optimization follow-up (2026-12-06)

Applied and verified against the live Supabase project:

- Removed the duplicate `public.words(h)` index `words_h_idx`. Kept `words_h_idx1`, which had recorded index scans; the duplicate had zero scans.
- Added `public.tasks(class_id)` index `tasks_class_id_idx` to support class task lookups and foreign-key cascade checks.
- Confirmed the duplicate-index lint finding is cleared.
- The new tasks index currently has no recorded scans because `public.tasks` contains zero rows; it is retained to support the existing class/task feature as it is used.
- No user rows or RLS policies were changed.

Remaining performance findings: five tables still have multiple permissive SELECT policies; `push_subs_uid_idx` has no recorded scans. Do not remove that push-subscription index without reviewing the actual query and delete paths first.

## RLS policy optimization follow-up (2026-12-06)

Applied and verified against the live Supabase project:

- Consolidated the five duplicate permissive SELECT-policy findings on `classes`, `gram_edits`, `hsk_edits`, `site` and `tasks`.
- Replaced admin `FOR ALL` policies with equivalent INSERT, UPDATE and DELETE policies, leaving each table's existing SELECT visibility rule as the only SELECT policy.
- Kept the original visibility semantics: `classes` and `tasks` remain visible to admins and the relevant class members; grammar edits, HSK edits and site configuration remain readable to authenticated users as before.
- Wrapped stable `is_admin()` checks in scalar subqueries to allow PostgreSQL initPlan evaluation.
- Live policy inspection confirmed the dedicated SELECT rules and admin write rules are present.
- Supabase performance lint no longer reports multiple permissive SELECT policies. No rows, grants or table schemas were changed.

Remaining low-severity findings: `push_subs_uid_idx` has no recorded scans; `tasks_class_id_idx` is new and has not yet been used because the tasks table is currently empty. Both are retained intentionally.

## Security audit follow-up (2026-12-22, pending DB apply)

Migration `20261222180000_audit_security_fixes.sql` prepares fixes for:

- `hsk_game_room_players` & `realtime.messages`: replaced self-referencing RLS lookup (PostgreSQL `42P17` infinite recursion) with `public.is_game_room_member(text)` (`SECURITY DEFINER`, `SET search_path = ''`, `authenticated` only).
- `hsk_game_room_players_insert_self`: checks that the target room exists, is not expired, and is in `'waiting'` status (or the caller is the host).
- `hsk_game_stats_read`: enforces `hidden = false or user_id = (select auth.uid())`.
- `public.is_premium_enabled()`: boolean-only `SECURITY DEFINER` RPC callable by `anon` and `authenticated`, allowing the Cloudflare Worker (`worker/lib-worker.js`) to check the Premium gate without exposing payment details inside `public.site.notice` (fails closed on malformed JSON).
- `push_subs_endpoint_https_chk`: enforces `https://` Web Push endpoints (`NOT VALID` for safe rollout).

Rollout order: apply `20261222180000_audit_security_fixes.sql` to Supabase **before** deploying the updated `worker/lib-worker.js` (or set `PREMIUM_REQUIRED = "true"` / `"false"` in `worker/wrangler.toml`).

Note: `hsk_game_stats` XP/games/best remain client-submitted until replaced by server-side RPC scoring, and `hsk_game_rooms_read` remains readable for unexpired rooms so `joinRoom()` can look up rooms by code prior to joining.

## 2026-12-29: ko_progress

Миграц `ko_progress`: солонгос хэсгийн ахиц (jsonb, нэг хүн нэг мөр). RLS идэвхтэй, зөвхөн өөрийн мөрийг унших/бичих; `anon` эрхгүй.
