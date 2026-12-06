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

## Index optimization follow-up (2026-12-06)

Applied and verified against the live Supabase project:

- Removed the duplicate `public.words(h)` index `words_h_idx`. Kept `words_h_idx1`, which had recorded index scans; the duplicate had zero scans.
- Added `public.tasks(class_id)` index `tasks_class_id_idx` to support class task lookups and foreign-key cascade checks.
- Confirmed the duplicate-index lint finding is cleared.
- The new tasks index currently has no recorded scans because `public.tasks` contains zero rows; it is retained to support the existing class/task feature as it is used.
- No user rows or RLS policies were changed.

Remaining performance findings: five tables still have multiple permissive SELECT policies; `push_subs_uid_idx` has no recorded scans. Do not remove that push-subscription index without reviewing the actual query and delete paths first.
