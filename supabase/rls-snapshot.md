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
