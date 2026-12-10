-- Shaxsiy lug'at: o'qish (Reading) paytida belgilangan va "Lug'atga" qo'shilgan so'zlar
create table if not exists public.user_words (
  user_id uuid not null references public.profiles(id) on delete cascade,
  en text not null check (char_length(en) between 1 and 60),
  uz text not null default '' check (char_length(uz) <= 200),
  def text not null default '' check (char_length(def) <= 500),
  created_at timestamptz not null default now(),
  primary key (user_id, en)
);
alter table public.user_words enable row level security;
-- Faqat o'zi ko'radi va yozadi; o'qituvchi/ota-ona/admin ko'ra oladi (kuzatish uchun)
create policy uw_own on public.user_words for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy uw_staff_read on public.user_words for select using (my_role() = 'admin' or is_teacher_of(user_id) or is_parent_of(user_id));
grant select, insert, update, delete on public.user_words to authenticated;
revoke all on public.user_words from anon;
