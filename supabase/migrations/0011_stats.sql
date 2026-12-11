-- ZIS English — admin "Statistika" bo'limi: kirishlar jurnali va umumiy hisobot.
-- login_events: har kirish (login) va saytga qaytish (visit, 30 daqiqada 1 marta) yoziladi.
-- admin_stats(kun): grafik va jadvallar uchun hamma ma'lumot bitta so'rovda (faqat admin).
-- Qayta ishga tushirish xavfsiz.
set search_path = public, extensions;

create table if not exists public.login_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles on delete cascade,
  kind text not null default 'visit' check (kind in ('login', 'visit')),
  device text check (device is null or length(device) <= 20),
  created_at timestamptz not null default now()
);
create index if not exists login_events_at_idx on public.login_events (created_at desc);
create index if not exists login_events_user_idx on public.login_events (user_id, created_at desc);
create index if not exists activity_log_at_idx on public.activity_log (created_at desc);
create index if not exists exam_results_at_idx on public.exam_results (created_at desc);

alter table public.login_events enable row level security;
drop policy if exists le_read on public.login_events;
create policy le_read on public.login_events for select using (user_id = auth.uid() or my_role() = 'admin');
revoke all on public.login_events from anon, authenticated;
grant select on public.login_events to authenticated;

-- Mijoz faqat shu funksiya orqali yozadi: o'zi uchun, takrorlarsiz
create or replace function public.log_visit(p_kind text default 'visit', p_device text default null) returns void
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_kind text := case when p_kind = 'login' then 'login' else 'visit' end;
  v_dev text := case when p_device in ('phone', 'tablet', 'desktop') then p_device else null end;
begin
  if v_uid is null or not exists (select 1 from profiles where id = v_uid) then return; end if;
  if v_kind = 'visit' and exists (select 1 from login_events where user_id = v_uid and created_at > now() - interval '30 minutes') then return; end if;
  if v_kind = 'login' and exists (select 1 from login_events where user_id = v_uid and kind = 'login' and created_at > now() - interval '1 minute') then return; end if;
  insert into login_events (user_id, kind, device) values (v_uid, v_kind, v_dev);
end $$;

-- Jurnal bo'sh bo'lsa: Supabase Auth dagi oxirgi kirish vaqtini bir marta ko'chiramiz
insert into public.login_events (user_id, kind, created_at)
select u.id, 'login', u.last_sign_in_at
from auth.users u join public.profiles p on p.id = u.id
where u.last_sign_in_at is not null
  and not exists (select 1 from public.login_events e where e.user_id = u.id);

-- Hisobot. Kunlar Toshkent vaqti bo'yicha. "Faol" = shu kuni kirgan yoki biror faoliyat bajargan.
create or replace function public.admin_stats(p_days int default 30) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  v_days int := least(greatest(coalesce(p_days, 30), 1), 365);
  v_today date := (now() at time zone 'Asia/Tashkent')::date;
  v_from date := v_today - (v_days - 1);
  v_start timestamptz := v_from::timestamp at time zone 'Asia/Tashkent';
  v_pstart timestamptz := (v_from - v_days)::timestamp at time zone 'Asia/Tashkent';
  r jsonb;
begin
  if coalesce(my_role(), '') <> 'admin' then raise exception 'faqat admin'; end if;

  with ev as (
    select user_id, created_at from login_events where created_at >= v_pstart
    union all select user_id, created_at from activity_log where created_at >= v_pstart
    union all select user_id, created_at from exam_results where created_at >= v_pstart
  ), evd as (
    select user_id, created_at, (created_at at time zone 'Asia/Tashkent') as lt from ev
  ), cur as (select * from evd where created_at >= v_start),
  days as (select generate_series(v_from, v_today, interval '1 day')::date as day),
  ac as (select lt::date d, count(distinct user_id) n from cur group by 1),
  la as (select (created_at at time zone 'Asia/Tashkent')::date d, count(*) n from login_events where kind = 'login' and created_at >= v_start group by 1),
  aa as (select (created_at at time zone 'Asia/Tashkent')::date d, count(*) n from activity_log where created_at >= v_start group by 1),
  xa as (select day d, sum(xp) n from daily_stats where day >= v_from group by 1)
  select jsonb_build_object(
    'from', v_from, 'to', v_today, 'days_n', v_days,
    'days', (select coalesce(jsonb_agg(jsonb_build_object(
        'day', d.day, 'active', coalesce(ac.n, 0), 'logins', coalesce(la.n, 0), 'activities', coalesce(aa.n, 0), 'xp', coalesce(xa.n, 0)
      ) order by d.day), '[]'::jsonb)
      from days d left join ac on ac.d = d.day left join la on la.d = d.day left join aa on aa.d = d.day left join xa on xa.d = d.day),
    'by_activity', (select coalesce(jsonb_agg(jsonb_build_object('activity', activity, 'n', n, 'xp', xp) order by n desc), '[]'::jsonb)
      from (select activity, count(*) n, coalesce(sum(xp), 0) xp from activity_log where created_at >= v_start group by activity) t),
    'by_device', (select coalesce(jsonb_agg(jsonb_build_object('device', device, 'n', n)), '[]'::jsonb)
      from (select coalesce(device, 'unknown') device, count(distinct user_id) n from login_events where created_at >= v_start group by 1) t),
    'heat', (select coalesce(jsonb_agg(jsonb_build_object('dow', dow, 'hour', hr, 'n', n)), '[]'::jsonb)
      from (select (extract(isodow from lt)::int - 1) dow, extract(hour from lt)::int hr, count(distinct (user_id, lt::date)) n
            from cur group by 1, 2) t),
    'prev', jsonb_build_object(
      'active', (select count(distinct user_id) from evd where created_at < v_start),
      'logins', (select count(*) from login_events where kind = 'login' and created_at >= v_pstart and created_at < v_start),
      'activities', (select count(*) from activity_log where created_at >= v_pstart and created_at < v_start),
      'xp', (select coalesce(sum(xp), 0) from daily_stats where day >= v_from - v_days and day < v_from)),
    'users', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', p.id, 'full_name', p.full_name, 'login', p.login, 'role', p.role, 'grade', p.grade, 'class_id', p.class_id,
        'avatar', p.avatar, 'xp_total', p.xp, 'level', p.level, 'streak', p.streak_count,
        'last_seen', greatest(
          (select max(created_at) from login_events where user_id = p.id),
          (select max(created_at) from activity_log where user_id = p.id),
          (select max(created_at) from exam_results where user_id = p.id)),
        'logins', (select count(*) from login_events where user_id = p.id and kind = 'login' and created_at >= v_start),
        'activities', (select count(*) from activity_log where user_id = p.id and created_at >= v_start),
        'lessons', (select count(*) from activity_log where user_id = p.id and activity = 'lesson' and created_at >= v_start),
        'exams', (select count(*) from exam_results where user_id = p.id and created_at >= v_start),
        'xp', (select coalesce(sum(xp), 0) from daily_stats where user_id = p.id and day >= v_from),
        'quests', (select count(*) from daily_stats where user_id = p.id and day >= v_from and quests_claimed),
        'active_days', (select count(distinct lt::date) from cur where user_id = p.id),
        'spark', (select jsonb_agg(coalesce(s.xp, 0) order by d.day) from days d left join daily_stats s on s.user_id = p.id and s.day = d.day)
      )), '[]'::jsonb) from profiles p),
    'recent', (select coalesce(jsonb_agg(x order by (x->>'at') desc), '[]'::jsonb) from (
        select jsonb_build_object('at', created_at, 'user_id', user_id, 'type', kind, 'device', device) x
          from (select * from login_events where created_at >= v_start order by created_at desc limit 150) l
        union all
        select jsonb_build_object('at', created_at, 'user_id', user_id, 'type', 'activity', 'activity', activity, 'topic', topic, 'xp', xp, 'accuracy', accuracy)
          from (select * from activity_log where created_at >= v_start order by created_at desc limit 150) a
        union all
        select jsonb_build_object('at', created_at, 'user_id', user_id, 'type', 'exam', 'exam', exam, 'section', section, 'label', label, 'band', band, 'level', level)
          from (select * from exam_results where created_at >= v_start order by created_at desc limit 60) e
      ) y)
  ) into r;
  return r;
end $$;

-- Bitta foydalanuvchining batafsil tarixi (admin)
create or replace function public.admin_user_timeline(p_user uuid, p_limit int default 200) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare v_lim int := least(greatest(coalesce(p_limit, 200), 1), 500);
begin
  if coalesce(my_role(), '') <> 'admin' then raise exception 'faqat admin'; end if;
  return (select coalesce(jsonb_agg(x order by (x->>'at') desc), '[]'::jsonb) from (
    select x from (
      select jsonb_build_object('at', created_at, 'type', kind, 'device', device) x, created_at from login_events where user_id = p_user
      union all
      select jsonb_build_object('at', created_at, 'type', 'activity', 'activity', activity, 'topic', topic, 'xp', xp, 'accuracy', accuracy), created_at from activity_log where user_id = p_user
      union all
      select jsonb_build_object('at', created_at, 'type', 'exam', 'exam', exam, 'section', section, 'label', label, 'band', band, 'level', level), created_at from exam_results where user_id = p_user
    ) t order by created_at desc limit v_lim) y);
end $$;

revoke execute on function public.log_visit(text, text) from public, anon;
revoke execute on function public.admin_stats(int) from public, anon;
revoke execute on function public.admin_user_timeline(uuid, int) from public, anon;
grant execute on function public.log_visit(text, text) to authenticated;
grant execute on function public.admin_stats(int) to authenticated;
grant execute on function public.admin_user_timeline(uuid, int) to authenticated;
