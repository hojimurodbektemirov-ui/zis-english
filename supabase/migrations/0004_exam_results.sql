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

create index if not exists exam_results_user_idx on public.exam_results (user_id, created_at desc);

alter table public.exam_results enable row level security;

drop policy if exists er_read on public.exam_results;
create policy er_read on public.exam_results for select using (
  user_id = auth.uid() or public.my_role() = 'admin' or public.is_teacher_of(user_id) or public.is_parent_of(user_id)
);

drop policy if exists er_insert on public.exam_results;
create policy er_insert on public.exam_results for insert with check (user_id = auth.uid());

drop policy if exists er_admin_delete on public.exam_results;
create policy er_admin_delete on public.exam_results for delete using (public.my_role() = 'admin');

grant select, insert, delete on public.exam_results to authenticated;
