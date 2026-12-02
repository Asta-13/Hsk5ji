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
