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
   Keyin qolganlarini ham tartib bilan bajaring: `0004` … `0009`. `0009_avatars.sql` — do‘kondagi oddiy va noyob avatar to‘plamlari (adminga hammasi ochiq). `0008_staff_xp.sql` — ustoz va adminlar ham XP yig‘adi (uy vazifasi berish, kupon so‘rovini ko‘rib chiqish, darslar), hamma birga turadigan **umumiy reyting** (`leaderboard()`), hamda kvest bajarilganda ball yozilmay qoladigan xato tuzatilgan.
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

## Taraqqiyot va motivatsiya (o'quvchi bosh sahifasi va profil)

- **Kunlik maqsad**: 20 / 40 / 70 / 120 XP — o'quvchi o'zi tanlaydi, halqa bilan ko'rsatiladi, bajarilganda konfetti. Zanjir qoidasi o'zgarmaydi (kuniga 20 XP).
- **Faollik**: shu haftaning olov lentasi (Du–Ya) va oxirgi 6 oylik faollik xaritasi, eng uzun zanjir, faol kunlar.
- **Yutuqlar**: 10 ta yutuq × 4 bosqich (Bronza → Olmos): zanjir, XP, yod olingan so'zlar, darslar, 100% natijalar, duel, AI/mock, erta va kechki mashq, liga. Yangi bosqich ochilganda bayram banneri.
- **IELTS maqsadi** (8–11-sinf): maqsad band, imtihon sanasigacha kunlar, Listening/Reading/Writing/Speaking bo'yicha oxirgi natijalar va eng zaif ko'nikmaga havola.
- **Mukofot animatsiyalari**: XP sanab chiqadi, zanjir/kvest/darajada konfetti, yangi darajada markaziy oyna. `prefers-reduced-motion` da animatsiyalar o'chadi.

Hammasi mavjud jadvallardan (`activity_log`, `word_reviews`, `exam_results`, `mock_results`) o'qiladi — yangi SQL kerak emas. Maqsad va imtihon sanasi brauzerda saqlanadi.

## IELTS bo'limi: Cue Card, Writing Checker, kalkulyator, missiyalar (`/ielts`)

- **Cue Card (Speaking Part 2 · AI tahlil)**, “erkin mashq” varianti yonida qoldi: 10 ta karta, 1 daqiqa tayyorgarlik (qoralama + foydali iboralar), 2 daqiqa nutq — mikrofon yozib oladi va nutq matnga aylanadi (Chrome/Edge). Natija: taxminiy band (Fluency, Lexical, Grammar, Pronunciation), kuchli tomonlar, xatolar, tavsiyalar, yaxshilangan javob va Part 3 savollari. Server ulangan bo'lsa `ai-review` (`kind: speaking`, `mode: cue`) AI bilan baholaydi, aks holda `reviewSpeaking` (oflayn). Natija `exam_results` ga yoziladi (`details.mode = 'cue'`).
- **Writing Checker**: IELTS Writing endi `api.aiReview` orqali — AI kaliti bo'lsa server, bo'lmasa oflayn baholovchi.
- **Kalkulyator**: overall band (yaxlitlash izohi bilan) va **Maqsadga yo'l** — maqsad band va ma'lum Writing/Speaking bo'yicha qolgan ko'nikmalardan kerakli band va to'g'ri javoblar soni.
- **4 haftalik reja** (`plan` tabi; “Missiyalar” tabidagi mashqlardan alohida): 4 hafta × 5 vazifa. Testlar va AI tahlillari natijalardan avtomatik belgilanadi, darslar qo'lda. Keyingi hafta oldingisidan 3 ta missiya bajarilganda ochiladi. Kod: `src/lib/ieltsMissions.js`.

Yangi SQL kerak emas. AI Cue Card uchun faqat `supabase functions deploy ai-review` ni qayta bajaring.

## Sinf o'yinlari: saqlangan savollar va sinflar (`/pick`, `/wheel`)

- **Pick a Number**: savol to'plamlari nomi bilan saqlanadi (“Savol to'plamlarim”), keyin bir bosishda o'ynaladi yoki tahrirlanadi.
- **Spin the Wheel**: har sinf uchun alohida ro'yxat, o'zgarish o'zi saqlanadi. Aylantirishda olib tashlangan ismlarni bitta tugma qaytaradi.
- Hisobga kirilgan bo'lsa yozuvlar `game_sets` jadvalida turadi va faqat egasiga ko'rinadi (RLS). **`0013_game_sets.sql` ni SQL Editor'da bajarish shart**; bajarilmaguncha hammasi shu brauzerda saqlanadi va jadval paydo bo'lgach o'zi yuboriladi. Kod: `src/lib/gameSets.js`.

## Yangiliklar (sarlavhadagi qo'ng'iroqcha)

O'qilmagan yangiliklar soni `+1`, `+2` bo'lib turadi, yonidagi ikki ptichka hammasini o'qilgan qiladi. **Saytga yangi narsa qo'shilganda:**

- Practice mashqi (Reading, Listening, Grammar, Vocabulary): mashqning o'ziga `added: '2026-12-25'` (qo'shilgan kun) yozing — qo'ng'iroqchada o'zi chiqadi.
- Boshqa hammasi: `src/data/news.js` ga bitta yozuv (uch tilda sarlavha va matn).

Yangilik 60 kun ko'rinadi. Belgilar mehmonda brauzerda, kirganlarda hisobda (`user_metadata.news_read`) saqlanadi — SQL kerak emas. Kod: `src/lib/news.js`.

## Sahifalar va kirish huquqi

| Yo‘l | Kim uchun |
|---|---|
| `/` | Ochiq — bosh sahifa: 1–11-sinf ENGLISH lessons, pastda IELTS va CEFR |
| `/class/1` … `/class/11` | Ochiq — sinf darslari, so‘zlar (bosib eshitish), mashqlar. Login shart emas |
| `/mashq/:id` | Ochiq, menyusiz — ota-onalarga beriladigan havola: bitta Spelling ro‘yxati (mashq va test). Ustoz `/spelling` da “Ota-onalar havolasi”ni nusxalaydi; ro‘yxat tahrirlansa, havola o‘zgarmaydi |
| `/practice` | Ochiq — English Practice: Listening (Beginner–B2) va testlar, Reading, Grammar + Verbs & Tenses, Vocabulary (rasmli), Word Skills, Speaking, Writing, Diktant, Listen & Speak, Business English. Natija va XP — hisobga kirganlarga (`exam_results`, exam = `practice`, `0012_practice.sql`) |
| `/ielts`, `/cefr` | **Login + parol** bilan. Kirilmagan bo‘lsa `/login?next=…` ga yuboradi, kirgach qaytaradi |
| `/app/*` | Hisob egalari: o‘quvchi (XP, liga, duel), o‘qituvchi, ota-ona, admin |

Ochiq darsni mehmon ishlasa — natija saqlanmaydi; kirgan o‘quvchiga XP va tanga yoziladi.
IELTS/CEFR natijalari tarixi hozircha brauzerda (localStorage) saqlanadi.

## Kontent

- `src/data/content.js`: 1–4-sinf (har sinfga 6 tadan rasmli unit, `KIDS_UNITS`), 5–6-sinf Guess What! 5/6 va 7-sinf Prepare! unitlari (O‘zbekiston nashri, 2021), 8–11-sinf — ZIS dasturi (har sinfga 6 unit, so‘zlar platforma tomonidan tanlangan), grammatika banki, insho va nutq topshiriqlari.
- `src/data/exams.js`: IELTS (format, Reading passage, Listening skripti, Writing Task 1/2, Speaking Part 1–3, band jadvali) va CEFR (A1–C2 tavsifi, 24 savollik daraja testi, Multilevel shkalasi).

## Hali qilinmagan

- Sinfdoshlar bilan real vaqtli duel (hozir — darajaga moslashtirilgan sparring-raqib). Supabase Realtime bilan qo‘shish mumkin.
- Kontentni admin panelidan tahrirlash (jadvallar `units`/`words`/`questions` tayyor, UI yo‘q).
- 1–4 va 8–11-sinf darsliklarining rasmiy unitlari (hozir — platforma tanlagan mavzular).
- IELTS/CEFR natijalarini Supabase jadvaliga saqlash (hozir — brauzerda).
