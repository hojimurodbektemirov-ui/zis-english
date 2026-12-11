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
