-- Pick a Number savol to'plamlari (kind = 'pick') va Spin the Wheel ro'yxatlari (kind = 'wheel') hisobda saqlanadi.
-- Supabase → SQL Editor da bir marta ishga tushiring. Qayta ishga tushirish xavfsiz: mavjud yozuvlar o'chmaydi.
create table if not exists public.game_sets (
  id uuid primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('pick', 'wheel')),
  title text not null default '' check (char_length(title) <= 60),
  data jsonb not null check (octet_length(data::text) <= 500000),
  created_at timestamptz not null default now()
);
create index if not exists game_sets_user on public.game_sets (user_id, kind, created_at);
alter table public.game_sets enable row level security;
-- Faqat egasi ko'radi va o'zgartiradi: savollarning javobi boshqalarga ko'rinmaydi
drop policy if exists gs_own on public.game_sets;
create policy gs_own on public.game_sets for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
revoke all on public.game_sets from anon;
grant select, insert, update, delete on public.game_sets to authenticated;
notify pgrst, 'reload schema';
