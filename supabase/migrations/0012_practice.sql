-- Practice bo'limi (Listening, Diktant, Listen & Speak, Reading, Grammar, Vocabulary, Word Skills, Speaking, Writing, Business)
-- natijalari ham exam_results jadvaliga yoziladi: exam = 'practice'.
alter table public.exam_results drop constraint if exists exam_results_exam_check;
alter table public.exam_results add constraint exam_results_exam_check check (exam in ('ielts', 'cefr', 'practice'));

alter table public.exam_results drop constraint if exists exam_results_section_check;
alter table public.exam_results add constraint exam_results_section_check check (section in (
  'reading', 'listening', 'writing', 'speaking', 'placement',
  'dictation', 'listenspeak', 'grammar', 'vocabulary', 'wordskills', 'business', 'test'
));
