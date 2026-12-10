-- Diktor ovozlari (mp3) uchun ochiq bucket. Fayllarni faqat "tts" edge function (service role) yozadi,
-- sayt ularni ochiq URL orqali o'qiydi: /storage/v1/object/public/tts/<gb-f|gb-m|us-f|us-m>/<sha1>.mp3
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('tts', 'tts', true, 2097152, array['audio/mpeg'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
