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
