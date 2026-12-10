-- Rejalashtirilgan ishlar (Supabase: Database → Extensions → pg_cron va pg_net yoqilgan bo'lishi kerak).
-- Vaqtlar UTC da: Toshkent = UTC+5.
create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Dushanba 00:00 (Toshkent) = yakshanba 19:00 UTC: liga yakuni, mukofotlar, o'tish/tushish
select cron.schedule('league-rollover', '0 19 * * 0', $$ select public.league_rollover(); $$);
-- Dushanba 00:05: yangi hafta guruhlarini 30 kishidan taqsimlash
select cron.schedule('league-groups', '5 19 * * 0', $$ select public.league_group_sizes(); $$);

-- Har kuni 20:00 (Toshkent) = 15:00 UTC: Telegram streak eslatmasi
-- <PROJECT_REF> va <SERVICE_ROLE_KEY> ni o'z loyihangiz qiymatlari bilan almashtiring (Vault'da saqlash tavsiya etiladi).
select cron.schedule('telegram-streak', '0 15 * * *', $$
  select net.http_post(
    url := 'https://<PROJECT_REF>.supabase.co/functions/v1/telegram-reminders?type=streak',
    headers := jsonb_build_object('Authorization', 'Bearer <SERVICE_ROLE_KEY>'));
$$);
-- Yakshanba 19:00 (Toshkent) = 14:00 UTC: haftalik hisobot o'quvchi va ota-onaga
select cron.schedule('telegram-weekly', '0 14 * * 0', $$
  select net.http_post(
    url := 'https://<PROJECT_REF>.supabase.co/functions/v1/telegram-reminders?type=weekly',
    headers := jsonb_build_object('Authorization', 'Bearer <SERVICE_ROLE_KEY>'));
$$);
