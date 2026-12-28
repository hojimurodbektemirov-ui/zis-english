-- Ustozlar va adminlar natijasi o'quvchi va ota-onalarga ko'rinmaydi: buni faqat ustoz va admin ko'radi.
-- 0009 dagi leaderboard() va league_board shu ustunlar bilan qayta yoziladi. Qayta ishga tushirish xavfsiz, ma'lumot o'chmaydi.

create or replace view public.league_board with (security_invoker = false) as
  select lw.week_start, lw.band, lw.tier, lw.group_no, lw.user_id, lw.xp, pr.full_name, pr.frame, pr.avatar
  from league_weeks lw join profiles pr on pr.id = lw.user_id
  where lw.band <> 'staff' or my_role() in ('teacher', 'admin');
revoke all on public.league_board from anon;
grant select on public.league_board to authenticated;

create or replace function public.leaderboard(p_scope text default 'all', p_period text default 'week', p_limit int default 50)
returns table(user_id uuid, full_name text, role text, grade int, frame text, avatar text, level int, xp int, rank bigint, is_me boolean)
language sql stable security definer set search_path = public as $$
  with sc as (
    select case when my_role() in ('teacher', 'admin') then p_scope else 'student' end as v
  ), base as (
    select pr.id, pr.full_name, pr.role, pr.grade, pr.frame, pr.avatar, pr.level,
           case when p_period = 'all' then pr.xp
                else coalesce((select lw.xp from league_weeks lw where lw.user_id = pr.id and lw.week_start = week_start(tz_today())), 0) end as xp
    from profiles pr, sc
    where pr.role in ('student','teacher','admin')
      and (sc.v = 'all' or (sc.v = 'student' and pr.role = 'student') or (sc.v = 'staff' and pr.role in ('teacher','admin')))
  ), ranked as (
    select b.*, rank() over (order by b.xp desc) as rk, row_number() over (order by b.xp desc, b.full_name, b.id) as rn from base b
  )
  select id, full_name, role, grade, frame, avatar, level, xp, rk, id = auth.uid()
  from ranked
  where rn <= least(greatest(coalesce(p_limit, 50), 1), 200) or id = auth.uid()
  order by rn
$$;
revoke execute on function public.leaderboard(text, text, int) from public, anon;
grant execute on function public.leaderboard(text, text, int) to authenticated;
