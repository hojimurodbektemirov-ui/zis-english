-- ZIS English — BITTA FAYLDA YANGILASH (0008 + 0009)
-- Supabase → SQL Editor → New query → shu faylning HAMMASINI joylab, Run bosing.
-- Bir necha marta ishga tushirish xavfsiz.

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
set search_path = public, extensions;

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


-- ZIS English — avatarlar to'plami (do'kondagi «Oddiy» va «Noyob (Epic)» avatarlar)
-- 0008_staff_xp.sql dan KEYIN SQL Editor da bir marta ishga tushiring. Qayta ishga tushirish xavfsiz.
--
--  1) profiles.avatar endi tanlangan ko'rinishni saqlaydi: 'initials', 'b-…' (oddiy), 'e-…' (noyob); 'default' — hali tanlanmagan.
--     O'quvchi faqat sotib olgan to'plamidagi ko'rinishni tanlay oladi; adminga hammasi ochiq.
--  2) Tuzatish: «Noyob» ramkasi bor odam «Oddiy»ni olsa, ramka pasayib ketardi.
--  3) Liga va umumiy reytingda avatar ko'rinadi.

-- Supabase SQL Editor'da search_path boshqacha bo'lishi mumkin — public sxemani aniq belgilaymiz
set search_path = public, extensions;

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
