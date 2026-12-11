-- ZIS English — BAZANI TO'LIQ TIKLASH VA YANGILASH (0001, 0003–0011)
-- Supabase → SQL Editor → New query → shu faylning HAMMASINI joylab, Run bosing.
-- Xavfsiz: mavjud jadval va ma'lumotlar o'chirilmaydi; faqat yetishmayotganlari qo'shiladi,
-- funksiyalar yangilanadi. Xato bo'lsa hech narsa o'zgarmaydi (hammasi bitta tranzaksiyada).
-- 0002 (cron) bu yerga kirmaydi — u alohida, kalitlar bilan sozlanadi.

begin;
set local search_path = public, extensions;


-- ════════════ 0001_init.sql ════════════
-- ZIS English — asosiy sxema, xavfsizlik (RLS) va o'yin qoidalari
-- Barcha o'yin hisob-kitoblari (XP, tanga, streak, liga, do'kon) serverda,
-- SECURITY DEFINER funksiyalarda bajariladi: o'quvchi o'z balini to'g'ridan-to'g'ri o'zgartira olmaydi.

create extension if not exists pgcrypto;

-- ───────────────────────── Yordamchi ─────────────────────────
create or replace function public.tz_today() returns date
language sql stable as $$ select (now() at time zone 'Asia/Tashkent')::date $$;

create or replace function public.week_start(d date) returns date
language sql immutable as $$ select d - ((extract(isodow from d)::int) - 1) $$;

create or replace function public.band_for_grade(g int) returns text
language sql immutable as $$
  select case when g between 1 and 4 then 'kids' when g between 5 and 7 then 'middle' else 'exam' end
$$;

-- XP_jami(L) = 100 * L^1.5  →  L = floor((xp/100)^(2/3))
create or replace function public.level_for_xp(p_xp int) returns int
language sql immutable as $$
  select coalesce(max(l), 0) from generate_series(1, 200) l where round(100 * power(l, 1.5)) <= p_xp
$$;

-- ───────────────────────── Jadvallar ─────────────────────────
create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  grade int not null check (grade between 1 and 11),
  teacher_id uuid,
  join_code text unique not null default upper(substr(md5(random()::text), 1, 6)),
  created_at timestamptz default now()
);
alter table public.classes add column if not exists id uuid default gen_random_uuid();
alter table public.classes add column if not exists name text;
alter table public.classes add column if not exists grade int check (grade between 1 and 11);
alter table public.classes add column if not exists teacher_id uuid;
alter table public.classes add column if not exists join_code text unique not null default upper(substr(md5(random()::text), 1, 6));
alter table public.classes add column if not exists created_at timestamptz default now();

create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text not null default '',
  role text not null default 'student' check (role in ('admin','teacher','student','parent')),
  grade int check (grade between 1 and 11),
  class_id uuid references public.classes on delete set null,
  xp int not null default 0,
  coins int not null default 0,
  level int not null default 0,
  streak_count int not null default 0,
  streak_last_day date,
  streak_freezes int not null default 0 check (streak_freezes between 0 and 2),
  streak_broken_on date,
  streak_lost_count int not null default 0,
  streak_repair_month text,
  xp2_until timestamptz,
  league_tier int not null default 1 check (league_tier between 1 and 5),
  avatar text not null default 'default',
  frame text not null default 'none',
  badges text[] not null default '{}',
  parent_code text unique default upper(substr(md5(random()::text), 1, 8)),
  telegram_chat_id bigint,
  created_at timestamptz default now()
);
alter table public.profiles add column if not exists id uuid references auth.users on delete cascade;
alter table public.profiles add column if not exists full_name text not null default '';
alter table public.profiles add column if not exists role text not null default 'student' check (role in ('admin','teacher','student','parent'));
alter table public.profiles add column if not exists grade int check (grade between 1 and 11);
alter table public.profiles add column if not exists class_id uuid references public.classes on delete set null;
alter table public.profiles add column if not exists xp int not null default 0;
alter table public.profiles add column if not exists coins int not null default 0;
alter table public.profiles add column if not exists level int not null default 0;
alter table public.profiles add column if not exists streak_count int not null default 0;
alter table public.profiles add column if not exists streak_last_day date;
alter table public.profiles add column if not exists streak_freezes int not null default 0 check (streak_freezes between 0 and 2);
alter table public.profiles add column if not exists streak_broken_on date;
alter table public.profiles add column if not exists streak_lost_count int not null default 0;
alter table public.profiles add column if not exists streak_repair_month text;
alter table public.profiles add column if not exists xp2_until timestamptz;
alter table public.profiles add column if not exists league_tier int not null default 1 check (league_tier between 1 and 5);
alter table public.profiles add column if not exists avatar text not null default 'default';
alter table public.profiles add column if not exists frame text not null default 'none';
alter table public.profiles add column if not exists badges text[] not null default '{}';
alter table public.profiles add column if not exists parent_code text unique default upper(substr(md5(random()::text), 1, 8));
alter table public.profiles add column if not exists telegram_chat_id bigint;
alter table public.profiles add column if not exists created_at timestamptz default now();
do $c$ begin alter table public.classes add constraint classes_teacher_fk foreign key (teacher_id) references public.profiles(id) on delete set null; exception when duplicate_object or duplicate_table then null; end $c$;

create table if not exists public.parent_links (
  parent_id uuid references public.profiles on delete cascade,
  student_id uuid references public.profiles on delete cascade,
  primary key (parent_id, student_id)
);
alter table public.parent_links add column if not exists parent_id uuid references public.profiles on delete cascade;
alter table public.parent_links add column if not exists student_id uuid references public.profiles on delete cascade;

create table if not exists public.units (
  id uuid primary key default gen_random_uuid(),
  grade int not null,
  book text not null,
  number int not null,
  title text not null,
  unique (grade, number)
);
alter table public.units add column if not exists id uuid default gen_random_uuid();
alter table public.units add column if not exists grade int;
alter table public.units add column if not exists book text;
alter table public.units add column if not exists number int;
alter table public.units add column if not exists title text;

create table if not exists public.words (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid references public.units on delete cascade,
  en text not null, uz text not null, example text, ipa text, picture text
);
alter table public.words add column if not exists id uuid default gen_random_uuid();
alter table public.words add column if not exists unit_id uuid references public.units on delete cascade;
alter table public.words add column if not exists en text;
alter table public.words add column if not exists uz text;
alter table public.words add column if not exists example text;
alter table public.words add column if not exists ipa text;
alter table public.words add column if not exists picture text;

create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  band text not null check (band in ('kids','middle','exam')),
  topic text not null,
  prompt text not null,
  options jsonb not null,
  answer int not null,
  explain text
);
alter table public.questions add column if not exists id uuid default gen_random_uuid();
alter table public.questions add column if not exists band text check (band in ('kids','middle','exam'));
alter table public.questions add column if not exists topic text;
alter table public.questions add column if not exists prompt text;
alter table public.questions add column if not exists options jsonb;
alter table public.questions add column if not exists answer int;
alter table public.questions add column if not exists explain text;

create table if not exists public.activity_log (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles on delete cascade,
  activity text not null,
  ref text, topic text,
  accuracy numeric(4,3),
  xp int not null default 0,
  coins int not null default 0,
  created_at timestamptz not null default now()
);
alter table public.activity_log add column if not exists id bigint generated always as identity;
alter table public.activity_log add column if not exists user_id uuid references public.profiles on delete cascade;
alter table public.activity_log add column if not exists activity text;
alter table public.activity_log add column if not exists ref text;
alter table public.activity_log add column if not exists topic text;
alter table public.activity_log add column if not exists accuracy numeric(4,3);
alter table public.activity_log add column if not exists xp int not null default 0;
alter table public.activity_log add column if not exists coins int not null default 0;
alter table public.activity_log add column if not exists created_at timestamptz not null default now();
create index if not exists activity_log_user_created_idx on public.activity_log (user_id, created_at desc);

create table if not exists public.daily_stats (
  user_id uuid references public.profiles on delete cascade,
  day date not null,
  xp int not null default 0,
  coins int not null default 0,
  counts jsonb not null default '{}',
  ref_runs jsonb not null default '{}',
  quests_claimed boolean not null default false,
  primary key (user_id, day)
);
alter table public.daily_stats add column if not exists user_id uuid references public.profiles on delete cascade;
alter table public.daily_stats add column if not exists day date;
alter table public.daily_stats add column if not exists xp int not null default 0;
alter table public.daily_stats add column if not exists coins int not null default 0;
alter table public.daily_stats add column if not exists counts jsonb not null default '{}';
alter table public.daily_stats add column if not exists ref_runs jsonb not null default '{}';
alter table public.daily_stats add column if not exists quests_claimed boolean not null default false;

create table if not exists public.word_reviews (
  user_id uuid references public.profiles on delete cascade,
  word_key text not null,
  box int not null default 0,
  due date not null default public.tz_today(),
  wrong_count int not null default 0,
  primary key (user_id, word_key)
);
alter table public.word_reviews add column if not exists user_id uuid references public.profiles on delete cascade;
alter table public.word_reviews add column if not exists word_key text;
alter table public.word_reviews add column if not exists box int not null default 0;
alter table public.word_reviews add column if not exists due date not null default public.tz_today();
alter table public.word_reviews add column if not exists wrong_count int not null default 0;

create table if not exists public.league_weeks (
  week_start date not null,
  user_id uuid references public.profiles on delete cascade,
  band text not null,
  tier int not null,
  group_no int not null default 1,
  xp int not null default 0,
  final_rank int,
  primary key (week_start, user_id)
);
alter table public.league_weeks add column if not exists week_start date;
alter table public.league_weeks add column if not exists user_id uuid references public.profiles on delete cascade;
alter table public.league_weeks add column if not exists band text;
alter table public.league_weeks add column if not exists tier int;
alter table public.league_weeks add column if not exists group_no int not null default 1;
alter table public.league_weeks add column if not exists xp int not null default 0;
alter table public.league_weeks add column if not exists final_rank int;
create index if not exists league_weeks_board_idx on public.league_weeks (week_start, band, tier, group_no, xp desc);

create table if not exists public.shop_items (
  id text primary key,
  name text not null,
  price int not null,
  rule text not null,           -- 'freeze' | 'daily1' | 'once' | 'monthly1' | 'unlimited' | 'quarter1'
  needs_approval boolean not null default false
);
alter table public.shop_items add column if not exists id text;
alter table public.shop_items add column if not exists name text;
alter table public.shop_items add column if not exists price int;
alter table public.shop_items add column if not exists rule text;
alter table public.shop_items add column if not exists needs_approval boolean not null default false;
insert into public.shop_items values
 ('freeze','Streak Freeze (1 kunlik)',80,'freeze',false),
 ('xp2','2x XP kuchaytirgich (15 daqiqa)',60,'daily1',false),
 ('avatar','Oddiy avatar / profil ramkasi',150,'once',false),
 ('epic','Noyob (Epic) avatar / animatsiyali ramka',500,'once',false),
 ('hw_coupon','Maktab kuponi: «Uy vazifasidan 1 kun ozod»',800,'monthly1',true),
 ('ai_pro','Maktab kuponi: «AI Mock Test tahlili (Pro)»',300,'unlimited',false),
 ('gift','Real sovg‘a (daftar / ruchka / sertifikat)',2500,'quarter1',true) on conflict (id) do nothing;

create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade,
  item_id text not null references public.shop_items,
  price int not null,
  status text not null default 'done' check (status in ('done','pending','approved','rejected')),
  decided_by uuid references public.profiles,
  created_at timestamptz not null default now()
);
alter table public.purchases add column if not exists id uuid default gen_random_uuid();
alter table public.purchases add column if not exists user_id uuid references public.profiles on delete cascade;
alter table public.purchases add column if not exists item_id text references public.shop_items;
alter table public.purchases add column if not exists price int;
alter table public.purchases add column if not exists status text not null default 'done' check (status in ('done','pending','approved','rejected'));
alter table public.purchases add column if not exists decided_by uuid references public.profiles;
alter table public.purchases add column if not exists created_at timestamptz not null default now();

create table if not exists public.homework (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes on delete cascade,
  title text not null,
  topic text,
  unit_id uuid references public.units on delete set null,
  due date not null,
  auto boolean not null default false,
  created_by uuid references public.profiles,
  created_at timestamptz default now()
);
alter table public.homework add column if not exists id uuid default gen_random_uuid();
alter table public.homework add column if not exists class_id uuid references public.classes on delete cascade;
alter table public.homework add column if not exists title text;
alter table public.homework add column if not exists topic text;
alter table public.homework add column if not exists unit_id uuid references public.units on delete set null;
alter table public.homework add column if not exists due date;
alter table public.homework add column if not exists auto boolean not null default false;
alter table public.homework add column if not exists created_by uuid references public.profiles;
alter table public.homework add column if not exists created_at timestamptz default now();

create table if not exists public.homework_submissions (
  homework_id uuid references public.homework on delete cascade,
  user_id uuid references public.profiles on delete cascade,
  score int not null,
  submitted_at timestamptz default now(),
  primary key (homework_id, user_id)
);
alter table public.homework_submissions add column if not exists homework_id uuid references public.homework on delete cascade;
alter table public.homework_submissions add column if not exists user_id uuid references public.profiles on delete cascade;
alter table public.homework_submissions add column if not exists score int;
alter table public.homework_submissions add column if not exists submitted_at timestamptz default now();

create table if not exists public.mock_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade,
  exam text not null check (exam in ('ielts','multilevel')),
  listening numeric, reading numeric, writing numeric, speaking numeric, overall numeric,
  created_at timestamptz default now()
);
alter table public.mock_results add column if not exists id uuid default gen_random_uuid();
alter table public.mock_results add column if not exists user_id uuid references public.profiles on delete cascade;
alter table public.mock_results add column if not exists exam text check (exam in ('ielts','multilevel'));
alter table public.mock_results add column if not exists listening numeric;
alter table public.mock_results add column if not exists reading numeric;
alter table public.mock_results add column if not exists writing numeric;
alter table public.mock_results add column if not exists speaking numeric;
alter table public.mock_results add column if not exists overall numeric;
alter table public.mock_results add column if not exists created_at timestamptz default now();

create table if not exists public.ai_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade,
  kind text not null check (kind in ('writing','speaking')),
  input text not null,
  result jsonb not null,
  created_at timestamptz default now()
);
alter table public.ai_reviews add column if not exists id uuid default gen_random_uuid();
alter table public.ai_reviews add column if not exists user_id uuid references public.profiles on delete cascade;
alter table public.ai_reviews add column if not exists kind text check (kind in ('writing','speaking'));
alter table public.ai_reviews add column if not exists input text;
alter table public.ai_reviews add column if not exists result jsonb;
alter table public.ai_reviews add column if not exists created_at timestamptz default now();

-- ───────────────────────── Rollar ─────────────────────────
create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as $$
  select role from profiles where id = auth.uid()
$$;

create or replace function public.is_teacher_of(p_student uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles s join classes c on c.id = s.class_id
                 where s.id = p_student and c.teacher_id = auth.uid())
$$;

create or replace function public.is_parent_of(p_student uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from parent_links where parent_id = auth.uid() and student_id = p_student)
$$;

-- Yangi foydalanuvchi: profil yaratiladi. O'zini faqat student yoki parent qilib ro'yxatdan o'tkaza oladi;
-- teacher/admin rolini faqat admin beradi.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_role text := coalesce(new.raw_user_meta_data->>'role','student');
begin
  if v_role not in ('student','parent') then v_role := 'student'; end if;
  insert into profiles (id, full_name, role, grade)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''), v_role,
          nullif(new.raw_user_meta_data->>'grade','')::int);
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ───────────────────────── O'yin qoidalari ─────────────────────────
-- Faoliyat jadvali: baza XP, tanga, kunlik limit
create or replace function public.activity_rule(p_activity text)
returns table(base_xp int, base_coins int, daily_limit int)
language sql immutable as $$
  select x, c, l from (values
    ('lesson',     20,  5, 1000000),
    ('vocab',      15,  4, 5),
    ('duel_win',   30, 10, 10),
    ('duel_loss',  10,  2, 10),
    ('ai',         50, 15, 3),
    ('mock',      150, 40, 1)
  ) as t(a, x, c, l) where a = p_activity
  -- 'duel_win' va 'duel_loss' bitta 'duel' limitini bo'lishadi (pastda)
  limit 1
$$;

create or replace function public.quest_targets(p_band text) returns jsonb
language sql immutable as $$
  select case p_band
    when 'kids'  then '{"lesson":2,"vocab":1,"duel":0}'::jsonb
    when 'exam'  then '{"lesson":1,"vocab":1,"ai":1}'::jsonb
    else              '{"lesson":1,"vocab":1,"duel":1}'::jsonb end
$$;

-- Streakni kunga moslash: o'tkazib yuborilgan kunlarni Freeze bilan yopadi yoki zanjirni uzadi.
create or replace function public.sync_streak(p_uid uuid) returns void
language plpgsql security definer set search_path = public as $$
declare p profiles; v_today date := tz_today(); v_missed int;
begin
  select * into p from profiles where id = p_uid for update;
  if p.streak_last_day is null or p.streak_count = 0 then return; end if;
  v_missed := (v_today - p.streak_last_day) - 1;      -- kecha ham kirgan bo'lsa 0
  if v_missed <= 0 then return; end if;
  if v_missed <= p.streak_freezes then
    update profiles set streak_freezes = streak_freezes - v_missed,
                        streak_last_day = v_today - 1 where id = p_uid;
  else
    update profiles set streak_lost_count = streak_count, streak_count = 0,
                        streak_broken_on = v_today, streak_freezes = 0 where id = p_uid;
  end if;
end $$;

create or replace function public.award_activity(
  p_activity text, p_accuracy numeric default 1, p_ref text default null, p_topic text default null)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  p profiles;
  r record;
  v_today date := tz_today();
  d daily_stats;
  v_limit_key text := case when p_activity like 'duel_%' then 'duel' else p_activity end;
  v_count int; v_runs int;
  k_acc numeric; k_streak numeric; k_rep numeric;
  v_xp int; v_coins int; v_bonus_coins int := 0; v_old_level int; v_new_level int;
  v_streak_up boolean := false; v_quests jsonb; v_targets jsonb; v_band text;
  v_quest_done boolean := false; v_msgs text[] := '{}';
begin
  if v_uid is null then raise exception 'not authenticated'; end if;
  perform sync_streak(v_uid);
  select * into p from profiles where id = v_uid for update;
  if p.role <> 'student' then raise exception 'faqat o‘quvchilar ball yig‘adi'; end if;
  select * into r from activity_rule(p_activity);
  if not found then raise exception 'noma’lum faoliyat: %', p_activity; end if;

  insert into daily_stats (user_id, day) values (v_uid, v_today) on conflict do nothing;
  select * into d from daily_stats where user_id = v_uid and day = v_today for update;

  v_count := coalesce((d.counts->>v_limit_key)::int, 0);
  if v_count >= r.daily_limit then
    return jsonb_build_object('ok', false, 'reason', 'Bugungi limit tugadi', 'xp', 0, 'coins', 0);
  end if;

  -- K_aniqlik: 100% bo'lsa 1.2 (mukammal bonus)
  k_acc := case when p_accuracy >= 1 then 1.2 else greatest(p_accuracy, 0) end;
  -- K_streak = 1 + min(streak,10) * 0.05
  k_streak := 1 + least(p.streak_count, 10) * 0.05;
  -- K_takror (anti-farming): bir kunda shu darsning nechanchi marta ishlanishi
  v_runs := coalesce((d.ref_runs->>coalesce(p_ref, p_activity))::int, 0) + 1;
  k_rep := case when v_runs = 1 then 1.0 when v_runs = 2 then 0.5 else 0.1 end;

  v_xp := round(r.base_xp * k_acc * k_streak * k_rep);
  if p.xp2_until is not null and p.xp2_until > now() then v_xp := v_xp * 2; end if;
  -- Tanga: kunlik 150 soft cap (XP davom etadi)
  v_coins := least(round(r.base_coins * k_rep)::int, greatest(150 - d.coins, 0));

  -- Streak: kunda kamida 20 XP
  if d.xp < 20 and d.xp + v_xp >= 20 and (p.streak_last_day is distinct from v_today) then
    v_streak_up := true;
    p.streak_count := case when p.streak_last_day = v_today - 1 then p.streak_count + 1 else 1 end;
    p.streak_last_day := v_today;
    if p.streak_count = 7 then v_bonus_coins := v_bonus_coins + 30; v_msgs := v_msgs || '7 kunlik zanjir: +30 tanga'; end if;
    if p.streak_count = 30 then v_bonus_coins := v_bonus_coins + 150; p.badges := array_append(p.badges, 'streak30'); v_msgs := v_msgs || '30 kunlik zanjir: +150 tanga va nishon'; end if;
    if p.streak_count = 100 then v_bonus_coins := v_bonus_coins + 500; p.badges := array_append(p.badges, 'streak100'); v_msgs := v_msgs || '100 kunlik zanjir: +500 tanga'; end if;
  end if;

  update daily_stats set
    xp = xp + v_xp, coins = coins + v_coins,
    counts = jsonb_set(counts, array[v_limit_key], to_jsonb(v_count + 1)),
    ref_runs = jsonb_set(ref_runs, array[coalesce(p_ref, p_activity)], to_jsonb(v_runs))
  where user_id = v_uid and day = v_today
  returning * into d;

  -- Kunlik kvestlar: hammasi bajarilsa +40 XP, +20 tanga (1 marta)
  v_band := band_for_grade(coalesce(p.grade, 6));
  v_targets := quest_targets(v_band);
  if not d.quests_claimed and not exists (
      select 1 from jsonb_each_text(v_targets) t
      where coalesce((d.counts->>t.key)::int, 0) < t.value::int) then
    v_quest_done := true;
    v_xp := v_xp + 40; v_bonus_coins := v_bonus_coins + 20;
    update daily_stats set quests_claimed = true, xp = xp + 40 where user_id = v_uid and day = v_today;
    v_msgs := v_msgs || 'Kunlik kvestlar bajarildi: +40 XP, +20 tanga';
  end if;

  -- Daraja va Level Up bonusi: 10 × L
  v_old_level := p.level;
  v_new_level := level_for_xp(p.xp + v_xp);
  if v_new_level > v_old_level then
    v_bonus_coins := v_bonus_coins + 10 * v_new_level;
    v_msgs := v_msgs || format('Yangi daraja: %s (+%s tanga)', v_new_level, 10 * v_new_level);
  end if;

  update profiles set
    xp = p.xp + v_xp, coins = p.coins + v_coins + v_bonus_coins, level = v_new_level,
    streak_count = p.streak_count, streak_last_day = p.streak_last_day, badges = p.badges
  where id = v_uid;

  insert into activity_log (user_id, activity, ref, topic, accuracy, xp, coins)
  values (v_uid, p_activity, p_ref, p_topic, p_accuracy, v_xp, v_coins + v_bonus_coins);

  -- Haftalik liga XP
  insert into league_weeks (week_start, user_id, band, tier, xp)
  values (week_start(v_today), v_uid, v_band, p.league_tier, v_xp)
  on conflict (week_start, user_id) do update set xp = league_weeks.xp + excluded.xp;

  return jsonb_build_object('ok', true, 'xp', v_xp, 'coins', v_coins + v_bonus_coins,
    'level', v_new_level, 'levelUp', v_new_level > v_old_level, 'streak', p.streak_count,
    'streakUp', v_streak_up, 'questsDone', v_quest_done, 'messages', to_jsonb(v_msgs),
    'factors', jsonb_build_object('accuracy', k_acc, 'streak', k_streak, 'repeat', k_rep));
end $$;

-- Do'kon
create or replace function public.buy_item(p_item text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); p profiles; it shop_items; v_n int; v_status text := 'done';
begin
  select * into p from profiles where id = v_uid for update;
  select * into it from shop_items where id = p_item;
  if not found then raise exception 'mahsulot topilmadi'; end if;
  if p.coins < it.price then return jsonb_build_object('ok', false, 'reason', 'Tanga yetarli emas'); end if;

  if it.rule = 'freeze' and p.streak_freezes >= 2 then
    return jsonb_build_object('ok', false, 'reason', 'Maksimal 2 ta Freeze saqlash mumkin'); end if;
  if it.rule = 'daily1' then
    select count(*) into v_n from purchases where user_id = v_uid and item_id = p_item
      and (created_at at time zone 'Asia/Tashkent')::date = tz_today();
    if v_n > 0 then return jsonb_build_object('ok', false, 'reason', 'Kuniga 1 marta'); end if; end if;
  if it.rule = 'once' then
    select count(*) into v_n from purchases where user_id = v_uid and item_id = p_item;
    if v_n > 0 then return jsonb_build_object('ok', false, 'reason', 'Allaqachon sotib olingan'); end if; end if;
  if it.rule = 'monthly1' then
    select count(*) into v_n from purchases where user_id = v_uid and item_id = p_item and status <> 'rejected'
      and date_trunc('month', created_at) = date_trunc('month', now());
    if v_n > 0 then return jsonb_build_object('ok', false, 'reason', 'Oyiga 1 marta'); end if; end if;
  if it.rule = 'quarter1' then
    select count(*) into v_n from purchases where user_id = v_uid and item_id = p_item and status <> 'rejected'
      and date_trunc('quarter', created_at) = date_trunc('quarter', now());
    if v_n > 0 then return jsonb_build_object('ok', false, 'reason', 'Chorakda 1 marta'); end if; end if;

  if it.needs_approval then v_status := 'pending'; end if;
  update profiles set coins = coins - it.price,
    streak_freezes = streak_freezes + case when it.rule = 'freeze' then 1 else 0 end,
    xp2_until = case when p_item = 'xp2' then now() + interval '15 minutes' else xp2_until end,
    frame = case when p_item = 'avatar' then 'basic' when p_item = 'epic' then 'epic' else frame end
  where id = v_uid;
  insert into purchases (user_id, item_id, price, status) values (v_uid, p_item, it.price, v_status);
  return jsonb_build_object('ok', true, 'status', v_status);
end $$;

-- O'qituvchi kuponni tasdiqlaydi/rad etadi (rad etilsa tanga qaytadi)
create or replace function public.decide_purchase(p_id uuid, p_approve boolean) returns void
language plpgsql security definer set search_path = public as $$
declare pu purchases;
begin
  select * into pu from purchases where id = p_id for update;
  if pu.status <> 'pending' then return; end if;
  if not (my_role() = 'admin' or is_teacher_of(pu.user_id)) then raise exception 'ruxsat yo‘q'; end if;
  update purchases set status = case when p_approve then 'approved' else 'rejected' end, decided_by = auth.uid() where id = p_id;
  if not p_approve then update profiles set coins = coins + pu.price where id = pu.user_id; end if;
end $$;

-- Streakni tiklash: uzilgandan keyin 24 soat ichida, 100 tanga, oyiga 1 marta
create or replace function public.repair_streak() returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); p profiles; v_month text := to_char(tz_today(), 'YYYY-MM');
begin
  select * into p from profiles where id = v_uid for update;
  if p.streak_broken_on is null or tz_today() - p.streak_broken_on > 1 then
    return jsonb_build_object('ok', false, 'reason', 'Tiklash muddati o‘tgan'); end if;
  if p.streak_repair_month = v_month then return jsonb_build_object('ok', false, 'reason', 'Oyiga 1 marta'); end if;
  if p.coins < 100 then return jsonb_build_object('ok', false, 'reason', 'Tanga yetarli emas'); end if;
  update profiles set coins = coins - 100, streak_count = streak_lost_count, streak_last_day = tz_today() - 1,
    streak_broken_on = null, streak_repair_month = v_month where id = v_uid;
  return jsonb_build_object('ok', true);
end $$;

-- So'zlarni takrorlash (Smart Review, Leitner qutilari: 1, 2, 4, 7, 15 kun)
create or replace function public.review_word(p_key text, p_correct boolean) returns void
language plpgsql security definer set search_path = public as $$
declare v_box int;
begin
  insert into word_reviews (user_id, word_key) values (auth.uid(), p_key) on conflict do nothing;
  select box into v_box from word_reviews where user_id = auth.uid() and word_key = p_key;
  v_box := case when p_correct then least(v_box + 1, 5) else 0 end;
  update word_reviews set box = v_box,
    due = tz_today() + (array[1,1,2,4,7,15])[v_box + 1],
    wrong_count = wrong_count + case when p_correct then 0 else 1 end
  where user_id = auth.uid() and word_key = p_key;
end $$;

-- Haftalik liga yangilanishi — har dushanba 00:00 (Toshkent) cron orqali.
-- O'tish/qolish/tushish va Top-3 mukofotlari jadval bo'yicha.
create or replace function public.league_rollover() returns void
language plpgsql security definer set search_path = public as $$
declare v_prev date := week_start(tz_today()) - 7; g record; m record; v_rank int;
  promote int[] := array[10, 8, 6, 5, 0];
  demote_from int[] := array[31, 26, 25, 24, 26];
  rewards int[][] := array[[50,30,20],[80,50,30],[120,80,50],[180,120,80],[250,180,120]];
begin
  for g in select distinct band, tier, group_no from league_weeks where week_start = v_prev loop
    v_rank := 0;
    for m in select user_id from league_weeks where week_start = v_prev and band = g.band and tier = g.tier and group_no = g.group_no
             order by xp desc, user_id loop
      v_rank := v_rank + 1;
      update league_weeks set final_rank = v_rank where week_start = v_prev and user_id = m.user_id;
      if v_rank <= 3 then update profiles set coins = coins + rewards[g.tier][v_rank],
        badges = case when g.tier = 5 then array_append(badges, 'diamond_top3') else badges end where id = m.user_id; end if;
      if v_rank <= promote[g.tier] and g.tier < 5 then update profiles set league_tier = league_tier + 1 where id = m.user_id;
      elsif v_rank >= demote_from[g.tier] and g.tier > 1 then update profiles set league_tier = league_tier - 1 where id = m.user_id;
      end if;
    end loop;
  end loop;
end $$;

-- Yangi hafta guruhlari: 30 kishilik, yosh toifasi va liga bo'yicha
create or replace function public.league_group_sizes() returns void
language plpgsql security definer set search_path = public as $$
begin
  update league_weeks lw set group_no = sub.g from (
    select user_id, ((row_number() over (partition by band, tier order by user_id) - 1) / 30) + 1 as g
    from league_weeks where week_start = week_start(tz_today())) sub
  where lw.user_id = sub.user_id and lw.week_start = week_start(tz_today());
end $$;

-- O'qituvchi uchun: sinf o'quvchilarining mavzular bo'yicha o'rtacha natijasi
create or replace function public.class_mastery(p_class uuid)
returns table(student_id uuid, full_name text, topic text, avg_accuracy numeric, attempts int)
language sql stable security definer set search_path = public as $$
  select pr.id, pr.full_name, a.topic, round(avg(a.accuracy) * 100, 0), count(*)::int
  from profiles pr join activity_log a on a.user_id = pr.id
  where pr.class_id = p_class and a.topic is not null
    and (my_role() = 'admin' or exists (select 1 from classes c where c.id = p_class and c.teacher_id = auth.uid()))
  group by pr.id, pr.full_name, a.topic
$$;

create or replace function public.join_class(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare c classes;
begin
  select * into c from classes where join_code = upper(p_code);
  if not found then return jsonb_build_object('ok', false, 'reason', 'Kod topilmadi'); end if;
  update profiles set class_id = c.id, grade = c.grade where id = auth.uid();
  return jsonb_build_object('ok', true, 'class', c.name);
end $$;

create or replace function public.link_child(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare s profiles;
begin
  if my_role() <> 'parent' then raise exception 'faqat ota-ona'; end if;
  select * into s from profiles where parent_code = upper(p_code) and role = 'student';
  if not found then return jsonb_build_object('ok', false, 'reason', 'Kod topilmadi'); end if;
  insert into parent_links values (auth.uid(), s.id) on conflict do nothing;
  return jsonb_build_object('ok', true, 'name', s.full_name);
end $$;

create or replace function public.set_role(p_user uuid, p_role text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if my_role() <> 'admin' then raise exception 'faqat admin'; end if;
  update profiles set role = p_role where id = p_user;
end $$;

-- ───────────────────────── RLS ─────────────────────────
alter table public.profiles enable row level security;
alter table public.classes enable row level security;
alter table public.parent_links enable row level security;
alter table public.units enable row level security;
alter table public.words enable row level security;
alter table public.questions enable row level security;
alter table public.activity_log enable row level security;
alter table public.daily_stats enable row level security;
alter table public.word_reviews enable row level security;
alter table public.league_weeks enable row level security;
alter table public.shop_items enable row level security;
alter table public.purchases enable row level security;
alter table public.homework enable row level security;
alter table public.homework_submissions enable row level security;
alter table public.mock_results enable row level security;
alter table public.ai_reviews enable row level security;

-- Profil: o'zi, o'qituvchisi, ota-onasi, admin ko'radi. Liga uchun ism/XP hammaga ochiq (pastdagi view).
drop policy if exists p_read on public.profiles;
create policy p_read on public.profiles for select using
  (id = auth.uid() or my_role() = 'admin' or is_teacher_of(id) or is_parent_of(id));
-- O'zi faqat ism va avatarni o'zgartiradi (ball ustunlari trigger bilan himoyalangan)
drop policy if exists p_update_self on public.profiles;
create policy p_update_self on public.profiles for update using (id = auth.uid());
drop policy if exists p_admin_all on public.profiles;
create policy p_admin_all on public.profiles for all using (my_role() = 'admin');

create or replace function public.protect_profile() returns trigger
language plpgsql as $$
begin
  -- To'g'ridan-to'g'ri API so'rovida current_user = 'authenticated'; SECURITY DEFINER o'yin funksiyalari
  -- egasi nomidan ishlaydi, shuning uchun ular ballarni o'zgartira oladi, o'quvchining o'zi esa yo'q.
  if current_user = 'authenticated' and coalesce(my_role(), '') <> 'admin' then
    new.xp := old.xp; new.coins := old.coins; new.level := old.level; new.role := old.role;
    new.streak_count := old.streak_count; new.streak_freezes := old.streak_freezes;
    new.league_tier := old.league_tier; new.badges := old.badges; new.xp2_until := old.xp2_until;
    new.class_id := old.class_id; new.frame := old.frame; new.parent_code := old.parent_code;
    new.telegram_chat_id := old.telegram_chat_id; new.grade := old.grade;
  end if;
  return new;
end $$;
drop trigger if exists protect_profile on public.profiles;
create trigger protect_profile before update on public.profiles for each row execute function public.protect_profile();

drop policy if exists c_read on public.classes;
create policy c_read on public.classes for select using (true);
drop policy if exists c_write on public.classes;
create policy c_write on public.classes for all
  using (my_role() = 'admin' or (my_role() = 'teacher' and teacher_id = auth.uid()))
  with check (my_role() = 'admin' or (my_role() = 'teacher' and teacher_id = auth.uid()));

drop policy if exists pl_read on public.parent_links;
create policy pl_read on public.parent_links for select using (parent_id = auth.uid() or my_role() = 'admin');

drop policy if exists content_read_u on public.units;
create policy content_read_u on public.units for select using (true);
drop policy if exists content_read_w on public.words;
create policy content_read_w on public.words for select using (true);
drop policy if exists content_read_q on public.questions;
create policy content_read_q on public.questions for select using (true);
drop policy if exists content_write_u on public.units;
create policy content_write_u on public.units for all using (my_role() in ('admin','teacher'));
drop policy if exists content_write_w on public.words;
create policy content_write_w on public.words for all using (my_role() in ('admin','teacher'));
drop policy if exists content_write_q on public.questions;
create policy content_write_q on public.questions for all using (my_role() in ('admin','teacher'));

drop policy if exists log_read on public.activity_log;
create policy log_read on public.activity_log for select using
  (user_id = auth.uid() or my_role() = 'admin' or is_teacher_of(user_id) or is_parent_of(user_id));
drop policy if exists ds_read on public.daily_stats;
create policy ds_read on public.daily_stats for select using
  (user_id = auth.uid() or my_role() = 'admin' or is_teacher_of(user_id) or is_parent_of(user_id));
drop policy if exists wr_read on public.word_reviews;
create policy wr_read on public.word_reviews for select using (user_id = auth.uid());
drop policy if exists lw_read on public.league_weeks;
create policy lw_read on public.league_weeks for select using (true);
drop policy if exists si_read on public.shop_items;
create policy si_read on public.shop_items for select using (true);
drop policy if exists pu_read on public.purchases;
create policy pu_read on public.purchases for select using
  (user_id = auth.uid() or my_role() = 'admin' or is_teacher_of(user_id));

drop policy if exists hw_read on public.homework;
create policy hw_read on public.homework for select using
  (my_role() = 'admin' or exists (select 1 from classes c where c.id = class_id and c.teacher_id = auth.uid())
   or exists (select 1 from profiles s where s.id = auth.uid() and s.class_id = homework.class_id)
   or exists (select 1 from parent_links l join profiles s on s.id = l.student_id where l.parent_id = auth.uid() and s.class_id = homework.class_id));
drop policy if exists hw_write on public.homework;
create policy hw_write on public.homework for all using
  (my_role() = 'admin' or exists (select 1 from classes c where c.id = class_id and c.teacher_id = auth.uid()));
drop policy if exists hs_rw on public.homework_submissions;
create policy hs_rw on public.homework_submissions for all using
  (user_id = auth.uid() or my_role() = 'admin' or is_teacher_of(user_id) or is_parent_of(user_id))
  with check (user_id = auth.uid());

drop policy if exists mr_rw on public.mock_results;
create policy mr_rw on public.mock_results for all using
  (user_id = auth.uid() or my_role() = 'admin' or is_teacher_of(user_id) or is_parent_of(user_id))
  with check (user_id = auth.uid());
drop policy if exists ai_rw on public.ai_reviews;
create policy ai_rw on public.ai_reviews for all using
  (user_id = auth.uid() or my_role() = 'admin' or is_teacher_of(user_id))
  with check (user_id = auth.uid());

-- Liga jadvali uchun ochiq ko'rinish (faqat ism va XP)
drop view if exists public.league_board;
create view public.league_board with (security_invoker = false) as
  select lw.week_start, lw.band, lw.tier, lw.group_no, lw.user_id, lw.xp, pr.full_name, pr.frame
  from league_weeks lw join profiles pr on pr.id = lw.user_id;
revoke all on public.league_board from anon;
grant select on public.league_board to authenticated;

-- Shu bazada ProStudent ham ishlaydi: uning km_* funksiyalari anon kalit bilan chaqiriladi, ularga tegilmaydi
do $zis$
declare f record;
begin
  for f in select p.oid::regprocedure as sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.proname not like 'km\_%' loop
    execute format('revoke execute on function %s from anon, public', f.sig);
  end loop;
end $zis$;
grant execute on all functions in schema public to authenticated;

-- Jadval huquqlari: faqat tizimga kirganlar (RLS qatorlarni cheklaydi); anonim mehmonlar hech narsa ko'rmaydi
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
revoke all on all tables in schema public from anon;


-- ════════════ 0003_logins.sql ════════════
-- Login + parol bilan kirish (email bilan ro'yxatdan o'tish yo'q).
-- Hisoblarni faqat admin ochadi. Ichkarida Supabase Auth ishlatiladi: login → "<login>@zis.local".

alter table public.profiles add column if not exists login text unique;

create or replace function public._create_auth_user(p_login text, p_password text, p_name text, p_role text, p_grade int)
returns uuid
language plpgsql security definer set search_path = public, extensions, auth as $$
declare v_id uuid := gen_random_uuid(); v_login text := lower(trim(p_login)); v_email text;
begin
  if v_login !~ '^[a-z0-9._-]{3,32}$' then raise exception 'Login 3–32 belgi: lotin harflari, raqam, . _ -'; end if;
  if length(p_password) < 6 then raise exception 'Parol kamida 6 belgi'; end if;
  if p_role not in ('admin','teacher','student','parent') then raise exception 'Noto‘g‘ri rol'; end if;
  if exists (select 1 from profiles where login = v_login) then raise exception 'Bu login band'; end if;
  v_email := v_login || '@zis.local';

  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change, email_change_token_new, email_change_token_current, reauthentication_token, phone_change, phone_change_token)
  values ('00000000-0000-0000-0000-000000000000', v_id, 'authenticated', 'authenticated', v_email,
    crypt(p_password, gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}', jsonb_build_object('full_name', p_name, 'grade', coalesce(p_grade::text, '')),
    now(), now(), '', '', '', '', '', '', '', '');

  insert into auth.identities (id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), v_id, v_id::text, 'email',
    jsonb_build_object('sub', v_id::text, 'email', v_email, 'email_verified', true), now(), now(), now());

  -- profil handle_new_user triggeri orqali yaratildi; rol va loginni o'rnatamiz
  update profiles set login = v_login, role = p_role, full_name = p_name,
    grade = case when p_role = 'student' then p_grade else null end where id = v_id;
  return v_id;
end $$;

-- Birinchi admin: faqat hali birorta admin bo'lmaganda ishlaydi (kirish sahifasidan chaqiriladi)
create or replace function public.bootstrap_admin(p_login text, p_password text, p_name text)
returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from profiles where role = 'admin') then return jsonb_build_object('ok', false, 'reason', 'Admin allaqachon mavjud'); end if;
  perform _create_auth_user(p_login, p_password, coalesce(nullif(p_name, ''), 'Administrator'), 'admin', null);
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.needs_bootstrap() returns boolean
language sql stable security definer set search_path = public as $$
  select not exists (select 1 from profiles where role = 'admin')
$$;

-- Admin: yangi hisob ochish
create or replace function public.admin_create_user(p_login text, p_password text, p_name text, p_role text, p_grade int default null, p_class uuid default null)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  if my_role() <> 'admin' then raise exception 'faqat admin'; end if;
  v_id := _create_auth_user(p_login, p_password, p_name, p_role, p_grade);
  if p_class is not null then update profiles set class_id = p_class, grade = (select grade from classes where id = p_class) where id = v_id; end if;
  return jsonb_build_object('ok', true, 'id', v_id);
end $$;

-- Admin: parolni almashtirish
create or replace function public.admin_set_password(p_user uuid, p_password text) returns void
language plpgsql security definer set search_path = public, extensions, auth as $$
begin
  if my_role() <> 'admin' then raise exception 'faqat admin'; end if;
  if length(p_password) < 6 then raise exception 'Parol kamida 6 belgi'; end if;
  update auth.users set encrypted_password = crypt(p_password, gen_salt('bf')), updated_at = now() where id = p_user;
end $$;

-- Admin: hisobni o'chirish
create or replace function public.admin_delete_user(p_user uuid) returns void
language plpgsql security definer set search_path = public, auth as $$
begin
  if my_role() <> 'admin' then raise exception 'faqat admin'; end if;
  if p_user = auth.uid() then raise exception 'O‘zingizni o‘chira olmaysiz'; end if;
  delete from auth.users where id = p_user;
end $$;

revoke execute on function public._create_auth_user(text, text, text, text, int) from public, anon, authenticated;
-- Shu bazada ProStudent ham ishlaydi: uning km_* funksiyalari anon kalit bilan chaqiriladi, ularga tegilmaydi
do $zis$
declare f record;
begin
  for f in select p.oid::regprocedure as sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.proname not like 'km\_%' loop
    execute format('revoke execute on function %s from anon, public', f.sig);
  end loop;
end $zis$;
grant execute on all functions in schema public to authenticated;
revoke execute on function public._create_auth_user(text, text, text, text, int) from authenticated;
grant execute on function public.bootstrap_admin(text, text, text) to anon;
grant execute on function public.needs_bootstrap() to anon;


-- ════════════ 0004_exam_results.sql ════════════
-- IELTS va CEFR bo'limlari natijalari (Reading, Listening, Writing, Speaking, daraja testi).
-- Har bir foydalanuvchi faqat o'z natijasini yozadi; o'zi, o'qituvchisi, ota-onasi va admin o'qiy oladi.

create table if not exists public.exam_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  exam text not null check (exam in ('ielts', 'cefr')),
  section text not null check (section in ('reading', 'listening', 'writing', 'speaking', 'placement')),
  label text not null check (length(label) <= 200),
  score numeric check (score >= 0),
  max_score numeric check (max_score > 0),
  band numeric check (band between 0 and 9 and band * 2 = floor(band * 2)),
  level text check (level in ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
  details jsonb not null default '{}'::jsonb check (pg_column_size(details) <= 32000),
  created_at timestamptz not null default now(),
  check (score is null or max_score is null or score <= max_score)
);
alter table public.exam_results add column if not exists id uuid default gen_random_uuid();
alter table public.exam_results add column if not exists user_id uuid not null default auth.uid() references public.profiles on delete cascade;
alter table public.exam_results add column if not exists exam text check (exam in ('ielts', 'cefr'));
alter table public.exam_results add column if not exists section text check (section in ('reading', 'listening', 'writing', 'speaking', 'placement'));
alter table public.exam_results add column if not exists label text check (length(label) <= 200);
alter table public.exam_results add column if not exists score numeric check (score >= 0);
alter table public.exam_results add column if not exists max_score numeric check (max_score > 0);
alter table public.exam_results add column if not exists band numeric check (band between 0 and 9 and band * 2 = floor(band * 2));
alter table public.exam_results add column if not exists level text check (level in ('A1', 'A2', 'B1', 'B2', 'C1', 'C2'));
alter table public.exam_results add column if not exists details jsonb not null default '{}'::jsonb check (pg_column_size(details) <= 32000);
alter table public.exam_results add column if not exists created_at timestamptz not null default now();

create index if not exists exam_results_user_idx on public.exam_results (user_id, created_at desc);

alter table public.exam_results enable row level security;

drop policy if exists er_read on public.exam_results;
drop policy if exists er_read on public.exam_results;
create policy er_read on public.exam_results for select using (
  user_id = auth.uid() or public.my_role() = 'admin' or public.is_teacher_of(user_id) or public.is_parent_of(user_id)
);

drop policy if exists er_insert on public.exam_results;
drop policy if exists er_insert on public.exam_results;
create policy er_insert on public.exam_results for insert with check (user_id = auth.uid());

drop policy if exists er_admin_delete on public.exam_results;
drop policy if exists er_admin_delete on public.exam_results;
create policy er_admin_delete on public.exam_results for delete using (public.my_role() = 'admin');

grant select, insert, delete on public.exam_results to authenticated;


-- ════════════ 0005_tts_bucket.sql ════════════
-- Diktor ovozlari (mp3) uchun ochiq bucket. Fayllarni faqat "tts" edge function (service role) yozadi,
-- sayt ularni ochiq URL orqali o'qiydi: /storage/v1/object/public/tts/<gb-f|gb-m|us-f|us-m>/<sha1>.mp3
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('tts', 'tts', true, 2097152, array['audio/mpeg'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;


-- ════════════ 0006_lock_internal_functions.sql ════════════
-- Bu funksiyalar ichida huquq tekshiruvi yo'q: faqat pg_cron (league_*) va award_activity (sync_streak)
-- ularni egasi nomidan chaqiradi. Foydalanuvchi API orqali chaqira olmasin — aks holda o'quvchi
-- league_rollover() ni qayta-qayta chaqirib tanga yig'adi yoki boshqaning streakini buzadi.
revoke execute on function public.league_rollover() from public, anon, authenticated;
revoke execute on function public.league_group_sizes() from public, anon, authenticated;
revoke execute on function public.sync_streak(uuid) from public, anon, authenticated;


-- ════════════ 0007_user_words.sql ════════════
-- Shaxsiy lug'at: o'qish (Reading) paytida belgilangan va "Lug'atga" qo'shilgan so'zlar
create table if not exists public.user_words (
  user_id uuid not null references public.profiles(id) on delete cascade,
  en text not null check (char_length(en) between 1 and 60),
  uz text not null default '' check (char_length(uz) <= 200),
  def text not null default '' check (char_length(def) <= 500),
  created_at timestamptz not null default now(),
  primary key (user_id, en)
);
alter table public.user_words add column if not exists user_id uuid references public.profiles(id) on delete cascade;
alter table public.user_words add column if not exists en text check (char_length(en) between 1 and 60);
alter table public.user_words add column if not exists uz text not null default '' check (char_length(uz) <= 200);
alter table public.user_words add column if not exists def text not null default '' check (char_length(def) <= 500);
alter table public.user_words add column if not exists created_at timestamptz not null default now();
alter table public.user_words enable row level security;
-- Faqat o'zi ko'radi va yozadi; o'qituvchi/ota-ona/admin ko'ra oladi (kuzatish uchun)
drop policy if exists uw_own on public.user_words;
create policy uw_own on public.user_words for all using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists uw_staff_read on public.user_words;
create policy uw_staff_read on public.user_words for select using (my_role() = 'admin' or is_teacher_of(user_id) or is_parent_of(user_id));
grant select, insert, update, delete on public.user_words to authenticated;
revoke all on public.user_words from anon;


-- ════════════ 0008_staff_xp.sql ════════════
-- ZIS English — ustoz va adminlar ham XP yig'adi + umumiy reyting
-- Supabase → SQL Editor da bir marta ishga tushiring (0001–0007 dan keyin). Qayta ishga tushirish xavfsiz.
--
-- Nima o'zgaradi:
--  1) award_activity: o'quvchi, ustoz va admin ball yig'adi (ota-ona — yo'q).
--     Ustoz/adminlar ligada alohida 'staff' guruhida turadi (o'quvchilarning o'tish o'rinlarini olmaydi).
--  2) Ustozlik faoliyati uchun XP: uy vazifasi berish (+25 XP, kuniga 3 ta) va
--     kupon/so'rovni ko'rib chiqish (+10 XP, kuniga 10 ta). Bular faqat server tomonida yoziladi.
--  3) Tuzatish: kvest/zanjir xabarlarida xato bor edi (text[] || 'matn'), shu sabab kvest bajarilganda ball yozilmay qolardi.
--  4) leaderboard(): o'quvchi, ustoz va admin birga turadigan umumiy reyting (hafta yoki barcha vaqt).

-- Supabase SQL Editor'da search_path boshqacha bo'lishi mumkin — public sxemani aniq belgilaymiz
set local search_path = public, extensions;

-- 0001 dagi yordamchi (bazada bo'lmasa ham ishlashi uchun qayta yaratiladi)
create or replace function public.band_for_grade(g int) returns text
language sql immutable as $$
  select case when g between 1 and 4 then 'kids' when g between 5 and 7 then 'middle' else 'exam' end
$$;

-- ───────────────────────── Qoidalar ─────────────────────────
create or replace function public.activity_rule(p_activity text)
returns table(base_xp int, base_coins int, daily_limit int)
language sql immutable as $$
  select x, c, l from (values
    ('lesson',         20,  5, 1000000),
    ('vocab',          15,  4, 5),
    ('duel_win',       30, 10, 10),
    ('duel_loss',      10,  2, 10),
    ('ai',             50, 15, 3),
    ('mock',          150, 40, 1),
    ('teach_homework', 25,  5, 3),
    ('teach_review',   10,  2, 10)
  ) as t(a, x, c, l) where a = p_activity
  limit 1
$$;

create or replace function public.quest_targets(p_band text) returns jsonb
language sql immutable as $$
  select case p_band
    when 'kids'  then '{"lesson":2,"vocab":1,"duel":0}'::jsonb
    when 'exam'  then '{"lesson":1,"vocab":1,"ai":1}'::jsonb
    when 'staff' then '{"lesson":1,"teach":1}'::jsonb
    else              '{"lesson":1,"vocab":1,"duel":1}'::jsonb end
$$;

create or replace function public.band_for_profile(p_role text, p_grade int) returns text
language sql immutable set search_path = public as $$
  select case when p_role in ('teacher','admin') then 'staff' else public.band_for_grade(coalesce(p_grade, 6)) end
$$;

-- ───────────────────────── Ball yozish yadrosi ─────────────────────────
-- Ichki funksiya: foydalanuvchi to'g'ridan-to'g'ri chaqira olmaydi (pastda revoke).
create or replace function public._award_core(
  p_uid uuid, p_activity text, p_accuracy numeric default 1, p_ref text default null, p_topic text default null)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := p_uid;
  p profiles;
  r record;
  v_today date := tz_today();
  d daily_stats;
  v_limit_key text := case when p_activity like 'duel_%' then 'duel'
                           when p_activity = 'teach_homework' then 'teach'
                           else p_activity end;
  v_count int; v_runs int;
  k_acc numeric; k_streak numeric; k_rep numeric;
  v_xp int; v_coins int; v_bonus_coins int := 0; v_old_level int; v_new_level int;
  v_streak_up boolean := false; v_targets jsonb; v_band text;
  v_quest_done boolean := false; v_msgs text[] := '{}';
begin
  if v_uid is null then raise exception 'not authenticated'; end if;
  perform sync_streak(v_uid);
  select * into p from profiles where id = v_uid for update;
  if not found then raise exception 'profil topilmadi'; end if;
  if p.role not in ('student','teacher','admin') then
    return jsonb_build_object('ok', false, 'reason', 'Bu rol uchun ball yozilmaydi', 'xp', 0, 'coins', 0);
  end if;
  select * into r from activity_rule(p_activity);
  if not found then raise exception 'noma’lum faoliyat: %', p_activity; end if;

  insert into daily_stats (user_id, day) values (v_uid, v_today) on conflict do nothing;
  select * into d from daily_stats where user_id = v_uid and day = v_today for update;

  v_count := coalesce((d.counts->>v_limit_key)::int, 0);
  if v_count >= r.daily_limit then
    return jsonb_build_object('ok', false, 'reason', 'Bugungi limit tugadi', 'xp', 0, 'coins', 0);
  end if;

  k_acc := case when p_accuracy >= 1 then 1.2 else greatest(p_accuracy, 0) end;
  k_streak := 1 + least(p.streak_count, 10) * 0.05;
  v_runs := coalesce((d.ref_runs->>coalesce(p_ref, p_activity))::int, 0) + 1;
  k_rep := case when v_runs = 1 then 1.0 when v_runs = 2 then 0.5 else 0.1 end;

  v_xp := round(r.base_xp * k_acc * k_streak * k_rep);
  if p.xp2_until is not null and p.xp2_until > now() then v_xp := v_xp * 2; end if;
  v_coins := least(round(r.base_coins * k_rep)::int, greatest(150 - d.coins, 0));

  if d.xp < 20 and d.xp + v_xp >= 20 and (p.streak_last_day is distinct from v_today) then
    v_streak_up := true;
    p.streak_count := case when p.streak_last_day = v_today - 1 then p.streak_count + 1 else 1 end;
    p.streak_last_day := v_today;
    if p.streak_count = 7 then v_bonus_coins := v_bonus_coins + 30; v_msgs := v_msgs || '7 kunlik zanjir: +30 tanga'::text; end if;
    if p.streak_count = 30 then v_bonus_coins := v_bonus_coins + 150; p.badges := array_append(p.badges, 'streak30'); v_msgs := v_msgs || '30 kunlik zanjir: +150 tanga va nishon'::text; end if;
    if p.streak_count = 100 then v_bonus_coins := v_bonus_coins + 500; p.badges := array_append(p.badges, 'streak100'); v_msgs := v_msgs || '100 kunlik zanjir: +500 tanga'::text; end if;
  end if;

  update daily_stats set
    xp = xp + v_xp, coins = coins + v_coins,
    counts = jsonb_set(counts, array[v_limit_key], to_jsonb(v_count + 1)),
    ref_runs = jsonb_set(ref_runs, array[coalesce(p_ref, p_activity)], to_jsonb(v_runs))
  where user_id = v_uid and day = v_today
  returning * into d;

  v_band := band_for_profile(p.role, p.grade);
  v_targets := quest_targets(v_band);
  if not d.quests_claimed and not exists (
      select 1 from jsonb_each_text(v_targets) t
      where coalesce((d.counts->>t.key)::int, 0) < t.value::int) then
    v_quest_done := true;
    v_xp := v_xp + 40; v_bonus_coins := v_bonus_coins + 20;
    update daily_stats set quests_claimed = true, xp = xp + 40 where user_id = v_uid and day = v_today;
    v_msgs := v_msgs || 'Kunlik kvestlar bajarildi: +40 XP, +20 tanga'::text;
  end if;

  v_old_level := p.level;
  v_new_level := level_for_xp(p.xp + v_xp);
  if v_new_level > v_old_level then
    v_bonus_coins := v_bonus_coins + 10 * v_new_level;
    v_msgs := v_msgs || format('Yangi daraja: %s (+%s tanga)', v_new_level, 10 * v_new_level);
  end if;

  update profiles set
    xp = p.xp + v_xp, coins = p.coins + v_coins + v_bonus_coins, level = v_new_level,
    streak_count = p.streak_count, streak_last_day = p.streak_last_day, badges = p.badges
  where id = v_uid;

  insert into activity_log (user_id, activity, ref, topic, accuracy, xp, coins)
  values (v_uid, p_activity, p_ref, p_topic, p_accuracy, v_xp, v_coins + v_bonus_coins);

  insert into league_weeks (week_start, user_id, band, tier, xp)
  values (week_start(v_today), v_uid, v_band, p.league_tier, v_xp)
  on conflict (week_start, user_id) do update set xp = league_weeks.xp + excluded.xp, band = excluded.band;

  return jsonb_build_object('ok', true, 'xp', v_xp, 'coins', v_coins + v_bonus_coins,
    'level', v_new_level, 'levelUp', v_new_level > v_old_level, 'streak', p.streak_count,
    'streakUp', v_streak_up, 'questsDone', v_quest_done, 'messages', to_jsonb(v_msgs),
    'factors', jsonb_build_object('accuracy', k_acc, 'streak', k_streak, 'repeat', k_rep));
end $$;

-- Ochiq API: o'quvchi/ustoz/admin o'zi uchun chaqiradi. Ustozlik XP lari faqat triggerlardan keladi.
create or replace function public.award_activity(
  p_activity text, p_accuracy numeric default 1, p_ref text default null, p_topic text default null)
returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if p_activity like 'teach\_%' then raise exception 'bu faoliyat avtomatik yoziladi'; end if;
  return _award_core(auth.uid(), p_activity, p_accuracy, p_ref, p_topic);
end $$;

-- ───────────────────────── Ustozlik faoliyati uchun XP ─────────────────────────
-- Uy vazifasi berilganda: vazifani yaratgan ustoz/admin (auth.uid()) XP oladi.
create or replace function public.award_teach_homework() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null then
    begin
      perform _award_core(auth.uid(), 'teach_homework', 1, 'hw-' || new.id::text, new.topic);
    exception when others then null;  -- XP yozilmasa ham vazifa saqlanadi
    end;
  end if;
  return new;
end $$;
drop trigger if exists homework_teach_xp on public.homework;
create trigger homework_teach_xp after insert on public.homework
  for each row execute function public.award_teach_homework();

-- Kupon so'rovi ko'rib chiqilganda: qaror qilgan ustoz/admin XP oladi
create or replace function public.decide_purchase(p_id uuid, p_approve boolean) returns void
language plpgsql security definer set search_path = public as $$
declare pu purchases;
begin
  select * into pu from purchases where id = p_id for update;
  if pu.status <> 'pending' then return; end if;
  if not (my_role() = 'admin' or is_teacher_of(pu.user_id)) then raise exception 'ruxsat yo‘q'; end if;
  update purchases set status = case when p_approve then 'approved' else 'rejected' end, decided_by = auth.uid() where id = p_id;
  if not p_approve then update profiles set coins = coins + pu.price where id = pu.user_id; end if;
  begin
    perform _award_core(auth.uid(), 'teach_review', 1, 'pu-' || p_id::text, null);
  exception when others then null;
  end;
end $$;

-- ───────────────────────── Umumiy reyting ─────────────────────────
-- Hamma (o'quvchi, ustoz, admin) bitta ro'yxatda. Faqat ism, rol, sinf, daraja va XP ko'rinadi.
-- p_scope: 'all' | 'student' | 'staff';  p_period: 'week' | 'all'
drop function if exists public.leaderboard(text, text, int);
create function public.leaderboard(p_scope text default 'all', p_period text default 'week', p_limit int default 50)
returns table(user_id uuid, full_name text, role text, grade int, frame text, level int, xp int, rank bigint, is_me boolean)
language sql stable security definer set search_path = public as $$
  with base as (
    select pr.id, pr.full_name, pr.role, pr.grade, pr.frame, pr.level,
           case when p_period = 'all' then pr.xp
                else coalesce((select lw.xp from league_weeks lw where lw.user_id = pr.id and lw.week_start = week_start(tz_today())), 0) end as xp
    from profiles pr
    where pr.role in ('student','teacher','admin')
      and (p_scope = 'all' or (p_scope = 'student' and pr.role = 'student') or (p_scope = 'staff' and pr.role in ('teacher','admin')))
  ), ranked as (
    select b.*, rank() over (order by b.xp desc) as rk, row_number() over (order by b.xp desc, b.full_name, b.id) as rn from base b
  )
  select id, full_name, role, grade, frame, level, xp, rk, id = auth.uid()
  from ranked
  where rn <= least(greatest(coalesce(p_limit, 50), 1), 200) or id = auth.uid()
  order by rn
$$;

revoke execute on function public._award_core(uuid, text, numeric, text, text) from public, anon, authenticated;
revoke execute on function public.award_teach_homework() from public, anon, authenticated;
revoke execute on function public.leaderboard(text, text, int) from public, anon;
grant execute on function public.leaderboard(text, text, int) to authenticated;
revoke execute on function public.band_for_profile(text, int) from public, anon;
grant execute on function public.award_activity(text, numeric, text, text) to authenticated;
grant execute on function public.decide_purchase(uuid, boolean) to authenticated;


-- ════════════ 0009_avatars.sql ════════════
-- ZIS English — avatarlar to'plami (do'kondagi «Oddiy» va «Noyob (Epic)» avatarlar)
-- 0008_staff_xp.sql dan KEYIN SQL Editor da bir marta ishga tushiring. Qayta ishga tushirish xavfsiz.
--
--  1) profiles.avatar endi tanlangan ko'rinishni saqlaydi: 'initials', 'b-…' (oddiy), 'e-…' (noyob); 'default' — hali tanlanmagan.
--     O'quvchi faqat sotib olgan to'plamidagi ko'rinishni tanlay oladi; adminga hammasi ochiq.
--  2) Tuzatish: «Noyob» ramkasi bor odam «Oddiy»ni olsa, ramka pasayib ketardi.
--  3) Liga va umumiy reytingda avatar ko'rinadi.

-- Supabase SQL Editor'da search_path boshqacha bo'lishi mumkin — public sxemani aniq belgilaymiz
set local search_path = public, extensions;

create or replace function public.protect_profile() returns trigger
language plpgsql as $$
begin
  -- To'g'ridan-to'g'ri API so'rovida current_user = 'authenticated'; SECURITY DEFINER o'yin funksiyalari
  -- egasi nomidan ishlaydi, shuning uchun ular ballarni o'zgartira oladi, o'quvchining o'zi esa yo'q.
  if current_user = 'authenticated' and coalesce(my_role(), '') <> 'admin' then
    new.xp := old.xp; new.coins := old.coins; new.level := old.level; new.role := old.role;
    new.streak_count := old.streak_count; new.streak_freezes := old.streak_freezes;
    new.league_tier := old.league_tier; new.badges := old.badges; new.xp2_until := old.xp2_until;
    new.class_id := old.class_id; new.frame := old.frame; new.parent_code := old.parent_code;
    new.telegram_chat_id := old.telegram_chat_id; new.grade := old.grade;
    -- Avatar: faqat ochilgan ko'rinish (oddiy — 'avatar' xaridi, noyob — 'epic' xaridi)
    if new.avatar is distinct from old.avatar and not (
         new.avatar in ('default','initials')
      or (new.avatar ~ '^b-[a-z]{2,20}$' and old.frame in ('basic','epic'))
      or (new.avatar ~ '^e-[a-z]{2,20}$' and old.frame = 'epic')) then
      new.avatar := old.avatar;
    end if;
  end if;
  return new;
end $$;

create or replace function public.buy_item(p_item text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); p profiles; it shop_items; v_n int; v_status text := 'done';
begin
  select * into p from profiles where id = v_uid for update;
  select * into it from shop_items where id = p_item;
  if not found then raise exception 'mahsulot topilmadi'; end if;
  if p.coins < it.price then return jsonb_build_object('ok', false, 'reason', 'Tanga yetarli emas'); end if;

  if it.rule = 'freeze' and p.streak_freezes >= 2 then
    return jsonb_build_object('ok', false, 'reason', 'Maksimal 2 ta Freeze saqlash mumkin'); end if;
  if it.rule = 'daily1' then
    select count(*) into v_n from purchases where user_id = v_uid and item_id = p_item
      and (created_at at time zone 'Asia/Tashkent')::date = tz_today();
    if v_n > 0 then return jsonb_build_object('ok', false, 'reason', 'Kuniga 1 marta'); end if; end if;
  if it.rule = 'once' then
    select count(*) into v_n from purchases where user_id = v_uid and item_id = p_item;
    if v_n > 0 then return jsonb_build_object('ok', false, 'reason', 'Allaqachon sotib olingan'); end if; end if;
  if it.rule = 'monthly1' then
    select count(*) into v_n from purchases where user_id = v_uid and item_id = p_item and status <> 'rejected'
      and date_trunc('month', created_at) = date_trunc('month', now());
    if v_n > 0 then return jsonb_build_object('ok', false, 'reason', 'Oyiga 1 marta'); end if; end if;
  if it.rule = 'quarter1' then
    select count(*) into v_n from purchases where user_id = v_uid and item_id = p_item and status <> 'rejected'
      and date_trunc('quarter', created_at) = date_trunc('quarter', now());
    if v_n > 0 then return jsonb_build_object('ok', false, 'reason', 'Chorakda 1 marta'); end if; end if;

  if it.needs_approval then v_status := 'pending'; end if;
  update profiles set coins = coins - it.price,
    streak_freezes = streak_freezes + case when it.rule = 'freeze' then 1 else 0 end,
    xp2_until = case when p_item = 'xp2' then now() + interval '15 minutes' else xp2_until end,
    frame = case when p_item = 'avatar' and frame <> 'epic' then 'basic' when p_item = 'epic' then 'epic' else frame end
  where id = v_uid;
  insert into purchases (user_id, item_id, price, status) values (v_uid, p_item, it.price, v_status);
  return jsonb_build_object('ok', true, 'status', v_status);
end $$;

-- Liga jadvali: avatar ustuni qo'shildi (oxiriga)
create or replace view public.league_board with (security_invoker = false) as
  select lw.week_start, lw.band, lw.tier, lw.group_no, lw.user_id, lw.xp, pr.full_name, pr.frame, pr.avatar
  from league_weeks lw join profiles pr on pr.id = lw.user_id;
revoke all on public.league_board from anon;
grant select on public.league_board to authenticated;

-- Umumiy reyting: avatar bilan
drop function if exists public.leaderboard(text, text, int);
create function public.leaderboard(p_scope text default 'all', p_period text default 'week', p_limit int default 50)
returns table(user_id uuid, full_name text, role text, grade int, frame text, avatar text, level int, xp int, rank bigint, is_me boolean)
language sql stable security definer set search_path = public as $$
  with base as (
    select pr.id, pr.full_name, pr.role, pr.grade, pr.frame, pr.avatar, pr.level,
           case when p_period = 'all' then pr.xp
                else coalesce((select lw.xp from league_weeks lw where lw.user_id = pr.id and lw.week_start = week_start(tz_today())), 0) end as xp
    from profiles pr
    where pr.role in ('student','teacher','admin')
      and (p_scope = 'all' or (p_scope = 'student' and pr.role = 'student') or (p_scope = 'staff' and pr.role in ('teacher','admin')))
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
grant execute on function public.buy_item(text) to authenticated;


-- ════════════ 0010_admin_edit_user.sql ════════════
-- ZIS English — admin foydalanuvchi loginini o'zgartiradi (ism, sinf, guruh esa to'g'ridan-to'g'ri saqlanadi)
-- Qayta ishga tushirish xavfsiz.
set local search_path = public, extensions;

create or replace function public.admin_set_login(p_user uuid, p_login text) returns void
language plpgsql security definer set search_path = public, extensions, auth as $$
declare v_login text := lower(trim(p_login)); v_email text;
begin
  if my_role() <> 'admin' then raise exception 'faqat admin'; end if;
  if v_login !~ '^[a-z0-9._-]{3,32}$' then raise exception 'Login 3–32 belgi: lotin harflari, raqam, . _ -'; end if;
  if exists (select 1 from profiles where login = v_login and id <> p_user) then raise exception 'Bu login band'; end if;
  v_email := v_login || '@zis.local';
  if exists (select 1 from auth.users where lower(email) = v_email and id <> p_user) then raise exception 'Bu login band'; end if;
  update profiles set login = v_login where id = p_user;
  update auth.users set email = v_email, updated_at = now() where id = p_user;
  update auth.identities set identity_data = coalesce(identity_data, '{}'::jsonb) || jsonb_build_object('email', v_email), updated_at = now()
    where user_id = p_user and provider = 'email';
end $$;

revoke execute on function public.admin_set_login(uuid, text) from public, anon;
grant execute on function public.admin_set_login(uuid, text) to authenticated;



-- ════════════ 0011_stats.sql ════════════
-- ZIS English — admin "Statistika" bo'limi: kirishlar jurnali va umumiy hisobot.
-- login_events: har kirish (login) va saytga qaytish (visit, 30 daqiqada 1 marta) yoziladi.
-- admin_stats(kun): grafik va jadvallar uchun hamma ma'lumot bitta so'rovda (faqat admin).
-- Qayta ishga tushirish xavfsiz.
set local search_path = public, extensions;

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

commit;

-- Natija: quyidagi ro'yxatda daily_stats, league_weeks, leaderboard va boshqalar ko'rinishi kerak
select 'jadval' as tur, table_name as nom from information_schema.tables where table_schema = 'public'
union all
select 'funksiya', proname from pg_proc where pronamespace = 'public'::regnamespace and proname in ('award_activity','_award_core','leaderboard','band_for_grade','buy_item','decide_purchase','admin_stats','log_visit')
order by 1, 2;
