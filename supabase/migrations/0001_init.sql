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
create table public.classes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  grade int not null check (grade between 1 and 11),
  teacher_id uuid,
  join_code text unique not null default upper(substr(md5(random()::text), 1, 6)),
  created_at timestamptz default now()
);

create table public.profiles (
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
alter table public.classes add constraint classes_teacher_fk foreign key (teacher_id) references public.profiles(id) on delete set null;

create table public.parent_links (
  parent_id uuid references public.profiles on delete cascade,
  student_id uuid references public.profiles on delete cascade,
  primary key (parent_id, student_id)
);

create table public.units (
  id uuid primary key default gen_random_uuid(),
  grade int not null,
  book text not null,
  number int not null,
  title text not null,
  unique (grade, number)
);

create table public.words (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid references public.units on delete cascade,
  en text not null, uz text not null, example text, ipa text, picture text
);

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  band text not null check (band in ('kids','middle','exam')),
  topic text not null,
  prompt text not null,
  options jsonb not null,
  answer int not null,
  explain text
);

create table public.activity_log (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles on delete cascade,
  activity text not null,
  ref text, topic text,
  accuracy numeric(4,3),
  xp int not null default 0,
  coins int not null default 0,
  created_at timestamptz not null default now()
);
create index on public.activity_log (user_id, created_at desc);

create table public.daily_stats (
  user_id uuid references public.profiles on delete cascade,
  day date not null,
  xp int not null default 0,
  coins int not null default 0,
  counts jsonb not null default '{}',
  ref_runs jsonb not null default '{}',
  quests_claimed boolean not null default false,
  primary key (user_id, day)
);

create table public.word_reviews (
  user_id uuid references public.profiles on delete cascade,
  word_key text not null,
  box int not null default 0,
  due date not null default public.tz_today(),
  wrong_count int not null default 0,
  primary key (user_id, word_key)
);

create table public.league_weeks (
  week_start date not null,
  user_id uuid references public.profiles on delete cascade,
  band text not null,
  tier int not null,
  group_no int not null default 1,
  xp int not null default 0,
  final_rank int,
  primary key (week_start, user_id)
);
create index on public.league_weeks (week_start, band, tier, group_no, xp desc);

create table public.shop_items (
  id text primary key,
  name text not null,
  price int not null,
  rule text not null,           -- 'freeze' | 'daily1' | 'once' | 'monthly1' | 'unlimited' | 'quarter1'
  needs_approval boolean not null default false
);
insert into public.shop_items values
 ('freeze','Streak Freeze (1 kunlik)',80,'freeze',false),
 ('xp2','2x XP kuchaytirgich (15 daqiqa)',60,'daily1',false),
 ('avatar','Oddiy avatar / profil ramkasi',150,'once',false),
 ('epic','Noyob (Epic) avatar / animatsiyali ramka',500,'once',false),
 ('hw_coupon','Maktab kuponi: «Uy vazifasidan 1 kun ozod»',800,'monthly1',true),
 ('ai_pro','Maktab kuponi: «AI Mock Test tahlili (Pro)»',300,'unlimited',false),
 ('gift','Real sovg‘a (daftar / ruchka / sertifikat)',2500,'quarter1',true);

create table public.purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade,
  item_id text not null references public.shop_items,
  price int not null,
  status text not null default 'done' check (status in ('done','pending','approved','rejected')),
  decided_by uuid references public.profiles,
  created_at timestamptz not null default now()
);

create table public.homework (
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

create table public.homework_submissions (
  homework_id uuid references public.homework on delete cascade,
  user_id uuid references public.profiles on delete cascade,
  score int not null,
  submitted_at timestamptz default now(),
  primary key (homework_id, user_id)
);

create table public.mock_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade,
  exam text not null check (exam in ('ielts','multilevel')),
  listening numeric, reading numeric, writing numeric, speaking numeric, overall numeric,
  created_at timestamptz default now()
);

create table public.ai_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade,
  kind text not null check (kind in ('writing','speaking')),
  input text not null,
  result jsonb not null,
  created_at timestamptz default now()
);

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
create policy p_read on public.profiles for select using
  (id = auth.uid() or my_role() = 'admin' or is_teacher_of(id) or is_parent_of(id));
-- O'zi faqat ism va avatarni o'zgartiradi (ball ustunlari trigger bilan himoyalangan)
create policy p_update_self on public.profiles for update using (id = auth.uid());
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
create trigger protect_profile before update on public.profiles for each row execute function public.protect_profile();

create policy c_read on public.classes for select using (true);
create policy c_write on public.classes for all
  using (my_role() = 'admin' or (my_role() = 'teacher' and teacher_id = auth.uid()))
  with check (my_role() = 'admin' or (my_role() = 'teacher' and teacher_id = auth.uid()));

create policy pl_read on public.parent_links for select using (parent_id = auth.uid() or my_role() = 'admin');

create policy content_read_u on public.units for select using (true);
create policy content_read_w on public.words for select using (true);
create policy content_read_q on public.questions for select using (true);
create policy content_write_u on public.units for all using (my_role() in ('admin','teacher'));
create policy content_write_w on public.words for all using (my_role() in ('admin','teacher'));
create policy content_write_q on public.questions for all using (my_role() in ('admin','teacher'));

create policy log_read on public.activity_log for select using
  (user_id = auth.uid() or my_role() = 'admin' or is_teacher_of(user_id) or is_parent_of(user_id));
create policy ds_read on public.daily_stats for select using
  (user_id = auth.uid() or my_role() = 'admin' or is_teacher_of(user_id) or is_parent_of(user_id));
create policy wr_read on public.word_reviews for select using (user_id = auth.uid());
create policy lw_read on public.league_weeks for select using (true);
create policy si_read on public.shop_items for select using (true);
create policy pu_read on public.purchases for select using
  (user_id = auth.uid() or my_role() = 'admin' or is_teacher_of(user_id));

create policy hw_read on public.homework for select using
  (my_role() = 'admin' or exists (select 1 from classes c where c.id = class_id and c.teacher_id = auth.uid())
   or exists (select 1 from profiles s where s.id = auth.uid() and s.class_id = homework.class_id)
   or exists (select 1 from parent_links l join profiles s on s.id = l.student_id where l.parent_id = auth.uid() and s.class_id = homework.class_id));
create policy hw_write on public.homework for all using
  (my_role() = 'admin' or exists (select 1 from classes c where c.id = class_id and c.teacher_id = auth.uid()));
create policy hs_rw on public.homework_submissions for all using
  (user_id = auth.uid() or my_role() = 'admin' or is_teacher_of(user_id) or is_parent_of(user_id))
  with check (user_id = auth.uid());

create policy mr_rw on public.mock_results for all using
  (user_id = auth.uid() or my_role() = 'admin' or is_teacher_of(user_id) or is_parent_of(user_id))
  with check (user_id = auth.uid());
create policy ai_rw on public.ai_reviews for all using
  (user_id = auth.uid() or my_role() = 'admin' or is_teacher_of(user_id))
  with check (user_id = auth.uid());

-- Liga jadvali uchun ochiq ko'rinish (faqat ism va XP)
create or replace view public.league_board with (security_invoker = false) as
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
