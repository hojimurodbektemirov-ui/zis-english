-- ZIS English — admin_grant_max.sql ni bekor qilish: super admin hisobini oldingi holatiga qaytarish
-- Qiymatlar faoliyat tarixidan qayta hisoblanadi (haqiqatda ishlangan darslar, o'yinlar, duel, xaridlar).
-- Faqat birinchi ochilgan admin hisobiga ta'sir qiladi. Qayta ishga tushirish xavfsiz. Ruxsatlar o'zgarmaydi.

set search_path = public, extensions;
delete from public.activity_log where user_id = (select id from public.profiles where role = 'admin' order by created_at nulls last, id limit 1) and ref = 'admin-grant-max';

set search_path = public, extensions;

update public.profiles p set
  xp = s.xp,
  level = public.level_for_xp(s.xp),
  coins = greatest(0, s.coins - s.spent),
  league_tier = 1,
  frame = s.frame,
  streak_freezes = least(2, s.freezes)
from (
  select
    coalesce((select sum(xp) from public.activity_log where user_id = t.id), 0)::int as xp,
    coalesce((select sum(coins) from public.activity_log where user_id = t.id), 0)::int as coins,
    coalesce((select sum(price) from public.purchases where user_id = t.id and status <> 'rejected'), 0)::int as spent,
    coalesce((select count(*) from public.purchases where user_id = t.id and item_id = 'freeze'), 0)::int as freezes,
    case when exists (select 1 from public.purchases where user_id = t.id and item_id = 'epic') then 'epic'
         when exists (select 1 from public.purchases where user_id = t.id and item_id = 'avatar') then 'basic'
         else 'none' end as frame
  from (select id from public.profiles where role = 'admin' order by created_at nulls last, id limit 1) t
) s
where p.id = (select id from public.profiles where role = 'admin' order by created_at nulls last, id limit 1);

-- Joriy hafta reytingi: faqat shu haftada haqiqatda yig'ilgan XP
update public.league_weeks lw set tier = 1, xp = coalesce((
    select sum(l.xp) from public.activity_log l
    where l.user_id = lw.user_id and (l.created_at at time zone 'Asia/Tashkent')::date >= lw.week_start), 0)
where lw.user_id = (select id from public.profiles where role = 'admin' order by created_at nulls last, id limit 1) and lw.week_start = public.week_start(public.tz_today());


select full_name, login, xp, level, coins, league_tier, frame
from public.profiles where id = (select id from public.profiles where role = 'admin' order by created_at nulls last, id limit 1);
