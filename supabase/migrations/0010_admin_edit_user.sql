-- ZIS English — admin foydalanuvchi loginini o'zgartiradi (ism, sinf, guruh esa to'g'ridan-to'g'ri saqlanadi)
-- Qayta ishga tushirish xavfsiz.
set search_path = public, extensions;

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
