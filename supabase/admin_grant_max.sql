-- ZIS English — super admin hisobiga maksimal XP, daraja, tanga va liga (admin qarori)
-- Supabase → SQL Editor → New query → hammasini joylab, Run.
-- Faqat BIRINCHI ochilgan admin hisobiga ta'sir qiladi (bootstrap admin). Qayta ishga tushirish xavfsiz:
-- qiymatlar qo'shilmaydi, maksimalga o'rnatiladi. Ruxsatlar (grant/revoke) o'zgarmaydi.
-- Bu dars natijasi emas: faoliyat tarixida "admin_grant" deb ochiq yoziladi.
begin;
set local search_path = public, extensions;

with target as (
  select id from public.profiles where role = 'admin' order by created_at nulls last, id limit 1
), upd as (
  update public.profiles p set
    xp = 282843,            -- 200-daraja (eng yuqori): 100 × 200^1.5
    level = 200,
    coins = 999999,
    league_tier = 5,        -- Olmos liga
    frame = 'epic',
    streak_freezes = 2
  from target t where p.id = t.id
  returning p.id
)
insert into public.activity_log (user_id, activity, ref, topic, accuracy, xp, coins)
select u.id, 'admin_grant', 'admin-grant-max', 'Admin', 1, 0, 0 from upd u
where not exists (select 1 from public.activity_log l where l.user_id = u.id and l.ref = 'admin-grant-max');

-- Haftalik reyting va liga uchun ham (joriy hafta)
insert into public.league_weeks (week_start, user_id, band, tier, xp)
select public.week_start(public.tz_today()), p.id, 'staff', 5, 282843
from public.profiles p where p.id = (select id from public.profiles where role = 'admin' order by created_at nulls last, id limit 1)
on conflict (week_start, user_id) do update set xp = greatest(public.league_weeks.xp, excluded.xp), tier = 5, band = 'staff';

commit;

-- Natija: kimga berilganini tekshiring
select full_name, login, role, xp, level, coins, league_tier, frame
from public.profiles where id = (select id from public.profiles where role = 'admin' order by created_at nulls last, id limit 1);
