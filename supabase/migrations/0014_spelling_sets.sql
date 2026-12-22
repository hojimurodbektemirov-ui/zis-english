-- Spelling ro'yxatlari (kind = 'spelling'): ustoz yoki admin yaratadi, saytdagi hamma (kirmaganlar ham) ko'radi.
-- Pick/Wheel to'plamlari avvalgidek faqat egasiga ko'rinadi. Qayta ishga tushirish xavfsiz.
alter table public.game_sets drop constraint if exists game_sets_kind_check;
alter table public.game_sets add constraint game_sets_kind_check check (kind in ('pick', 'wheel', 'spelling'));

-- O'qish: spelling ro'yxatlari hammaga ochiq
drop policy if exists gs_spelling_read on public.game_sets;
create policy gs_spelling_read on public.game_sets for select to anon, authenticated using (kind = 'spelling');

-- Yozish: spelling ro'yxatini faqat ustoz va admin yaratadi/o'zgartiradi (gs_own bilan birga ishlaydi)
drop policy if exists gs_spelling_write on public.game_sets;
create policy gs_spelling_write on public.game_sets as restrictive for insert to authenticated
  with check (kind <> 'spelling' or public.my_role() in ('teacher', 'admin'));
drop policy if exists gs_spelling_update on public.game_sets;
create policy gs_spelling_update on public.game_sets as restrictive for update to authenticated
  using (kind <> 'spelling' or public.my_role() in ('teacher', 'admin'))
  with check (kind <> 'spelling' or public.my_role() in ('teacher', 'admin'));

create index if not exists game_sets_kind on public.game_sets (kind, created_at);
grant select on public.game_sets to anon;
notify pgrst, 'reload schema';
