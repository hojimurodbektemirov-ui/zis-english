# ZIS English

1–11-sinf o‘quvchilari uchun ingliz tili platformasi: React + Tailwind (frontend), Supabase (backend), avtomatik insho tekshiruvi, Telegram (eslatmalar).

## Ishga tushirish

```
npm install
npm run dev        # http://localhost:5173
npm test           # o'yin qoidalari testlari
npm run build      # dist/ — istalgan statik xostingga (Vercel, Netlify)
```

`.env` bo‘lmasa sayt **demo rejimida** ishlaydi: barcha ma’lumot brauzerdagi localStorage’da, kirish sahifasida 6 ta demo hisob (admin, o‘qituvchi, 3 ta o‘quvchi, ota-ona). Demo parol — `src/lib/seed.js` faylida.

## Supabase’ni ulash (haqiqiy backend)

1. supabase.com da loyiha oching.
2. SQL Editor’da ketma-ket bajaring: `supabase/migrations/0001_init.sql`, keyin (pg_cron va pg_net yoqilgach) `0002_cron.sql` — undagi `<PROJECT_REF>` va `<SERVICE_ROLE_KEY>` ni almashtiring.
3. `.env.example` → `.env`, URL va anon kalitni yozing, `npm run dev`.
4. `supabase/migrations/0003_logins.sql` ni ham bajaring — kirish **login + parol** bilan, email bilan ro‘yxatdan o‘tish yo‘q.
   Authentication → Sign In / Providers’da “Allow new users to sign up” ni o‘chiring.
5. Birinchi admin: saytning “Kirish” sahifasi admin hali yo‘qligini o‘zi aniqlaydi va “Birinchi admin” shaklini ko‘rsatadi — login va parolni shu yerda o‘rnating. Qolgan hisoblarni (o‘quvchi, o‘qituvchi, ota-ona) admin panelidan oching.
5. AI va Telegram (ixtiyoriy):
   ```
   supabase secrets set ANTHROPIC_API_KEY=... TELEGRAM_BOT_TOKEN=... TELEGRAM_WEBHOOK_SECRET=...
   supabase functions deploy ai-review
   supabase functions deploy telegram-reminders --no-verify-jwt
   supabase functions deploy telegram-webhook --no-verify-jwt
   ```
   AI kaliti bo‘lmasa, insho oflayn baholovchi bilan tekshiriladi.

## O‘yin qoidalari (serverda — `award_activity`, demo’da — `src/lib/engine.js`)

- **XP** = round(asosiy × K_aniqlik × K_streak × K_takror); 100% → ×1.2; streak ×(1 + min(kun,10)·0.05); bir darsni kuniga 2-marta ×0.5, 3-martadan ×0.1; 2x kuchaytirgich.
- **Faoliyatlar**: mikro-dars 20 XP/5 tanga; lug‘at 15/4 (5/kun); duel 30/10 yoki 10/2 (10/kun); AI 50/15 (3/kun); mock 150/40 (1/kun); kunlik kvestlar +40 XP/+20 tanga.
- **Daraja**: XP_jami(L) = 100·L^1.5; daraja ko‘tarilganda 10·L tanga. Kunlik tanga limiti 150.
- **Streak**: kuniga 20 XP; Freeze (maks. 2) o‘tkazib yuborilgan kunni yopadi; 7/30/100 kun bonuslari; uzilgach 24 soat ichida 100 tangaga tiklash (oyiga 1).
- **Ligalar**: Bronza→Olmos, 30 kishilik guruh, yosh toifasi bo‘yicha, dushanba 00:00 (Toshkent) yangilanadi; o‘tish/tushish zonalari va Top-3 mukofotlari spetsifikatsiya bo‘yicha.
- **Do‘kon**: 7 mahsulot, cheklovlar serverda; kuponlar o‘qituvchi tasdig‘i bilan, rad etilsa tanga qaytadi.
- **Xavfsizlik**: RLS — o‘quvchi faqat o‘zini, o‘qituvchi o‘z sinfini, ota-ona bog‘langan farzandini ko‘radi; ball ustunlarini to‘g‘ridan-to‘g‘ri o‘zgartirib bo‘lmaydi.

## Kontent

`src/data/content.js`: 1–4-sinf (8 mavzu), 5–6-sinf Guess What! 5/6 va 7-sinf Prepare! unitlari (O‘zbekiston nashri, 2021), grammatika banki, insho va nutq topshiriqlari. 7-sinfda Unit 2 dan boshqa so‘zlar platforma tomonidan mavzuga mos tanlangan.

## Hali qilinmagan

- Sinfdoshlar bilan real vaqtli duel (hozir — darajaga moslashtirilgan sparring-raqib). Supabase Realtime bilan qo‘shish mumkin.
- Kontentni admin panelidan tahrirlash (jadvallar `units`/`words`/`questions` tayyor, UI yo‘q).
- 1–4 va 8–11-sinf darsliklarining rasmiy unitlari.
