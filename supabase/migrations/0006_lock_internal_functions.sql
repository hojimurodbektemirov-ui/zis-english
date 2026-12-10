-- Bu funksiyalar ichida huquq tekshiruvi yo'q: faqat pg_cron (league_*) va award_activity (sync_streak)
-- ularni egasi nomidan chaqiradi. Foydalanuvchi API orqali chaqira olmasin — aks holda o'quvchi
-- league_rollover() ni qayta-qayta chaqirib tanga yig'adi yoki boshqaning streakini buzadi.
revoke execute on function public.league_rollover() from public, anon, authenticated;
revoke execute on function public.league_group_sizes() from public, anon, authenticated;
revoke execute on function public.sync_streak(uuid) from public, anon, authenticated;
