// IELTS Academic kursi — Band 5.5 dan Band 9 gacha. Dunyodagi yetakchi tayyorlov platformalari (British Council,
// Cambridge, IDP va mashhur IELTS ustozlari) kurslari tuzilishiga andoza olib, platforma uchun YANGIDAN yozilgan.
// Matnlar, savollar va namuna javoblar original — rasmiy test materiali emas.
// Format: 2026 — test asosan kompyuterda topshiriladi (ba'zi joylarda "Writing on Paper" varianti bor), tuzilma o'zgarmagan.

const tf = (text, answer, explain) => ({ type: 'tfng', text, answer, explain })
const mc = (text, options, answer, explain) => ({ type: 'mcq', text, options, answer, explain })
const gap = (text, accept, explain) => ({ type: 'gap', text, accept, explain })

export const IELTS_COURSE = {
  eyebrow: 'Kurs · Band 5.5 → 9',
  title: 'IELTS Academic: to‘liq kurs',
  intro: 'Har bir ko‘nikma bo‘yicha strategiya, savol turlari, band 7–9 uchun til va namuna javoblar. Darslarni tartib bilan o‘ting, keyin “To‘liq test” bo‘limida o‘zingizni sinang.',
  roadmap: [
    ['Band 5.5 → 6.5', 'Savol turlarini bilish, vaqtni boshqarish, Task 1/Task 2 tuzilmasi. 1–3-modullar.'],
    ['Band 6.5 → 7.5', 'Paraphrase, aniq overview, bog‘lovchilarni tabiiy ishlatish, Part 2 ni 2 daqiqa to‘ldirish.'],
    ['Band 7.5 → 9', 'Kam uchraydigan collocation, murakkab grammatika xatosiz, nozik fikr (hedging), tabiiy nutq va intonatsiya.'],
  ],
  modules: [
    // ───────── 1. Strategiya ─────────
    {
      id: 'i-start', title: '1. Imtihon va baholash', tag: 'Start',
      desc: 'Avval qoidani bilib oling — keyin mashq samarali bo‘ladi.',
      lessons: [
        {
          id: 'i-format', title: 'IELTS 2026: format va strategiya', level: 'Barcha', minutes: 10,
          goal: 'To‘rt bo‘lim, vaqt, savollar soni va 2026-yildagi topshirish tartibini bilish.',
          sections: [
            { h: 'Imtihon tuzilmasi', table: [
              ['Bo‘lim', 'Vaqt', 'Tarkib'],
              ['Listening', '≈30 daqiqa', '4 qism, 40 savol. Kompyuterda javoblarni tekshirish uchun 2 daqiqa beriladi.'],
              ['Reading', '60 daqiqa', '3 ta uzun matn (jami ≈2 700 so‘z), 40 savol. Qo‘shimcha vaqt yo‘q.'],
              ['Writing', '60 daqiqa', 'Task 1 (150+ so‘z, ~20 daq) va Task 2 (250+ so‘z, ~40 daq). Task 2 ikki baravar og‘ir.'],
              ['Speaking', '11–14 daqiqa', 'Part 1 (4–5 daq), Part 2 (1 daq tayyorgarlik + 2 daq nutq), Part 3 (4–5 daq).'],
            ] },
            { h: '2026-yilda nima o‘zgardi?', list: [
              'IELTS asosan kompyuterda topshiriladi — qog‘ozdagi test bosqichma-bosqich to‘xtatilmoqda. Ba’zi markazlarda Writing’ni qo‘lda yozish (“Writing on Paper”) varianti saqlanadi.',
              'Test tuzilmasi, savol turlari va baholash o‘zgarmagan — bu kursdagi barcha strategiyalar amal qiladi.',
              'One Skill Retake: bitta ko‘nikmani qayta topshirish mumkin (u birinchi test bilan bir xil formatda bo‘lishi kerak).',
              'Natija 2 yil amal qiladi. Speaking alohida kunda bo‘lishi mumkin.',
            ] },
            { h: 'Kompyuterda yozishning afzalliklari', tone: 'tip', list: ['So‘zlar soni ekranda ko‘rinadi.', 'Matnni belgilash (highlight) va eslatma qoldirish mumkin.', 'Klaviaturada tez yozishni oldindan mashq qiling — daqiqasiga 30+ so‘z maqsad.'] },
          ],
          practice: [
            mc('How long is the Reading test?', ['40 minutes', '60 minutes', '60 minutes + 10 minutes transfer time', '90 minutes'], 1, 'Reading — 60 daqiqa, qo‘shimcha vaqt yo‘q.'),
            mc('Which task carries more marks in Writing?', ['Task 1', 'Task 2', 'They are equal', 'It depends on the test'], 1, 'Task 2 Task 1 dan ikki baravar ko‘p hisoblanadi.'),
            gap('In Speaking Part 2 you have ________ minute(s) to prepare. (NUMBER)', ['1', 'one'], '1 daqiqa tayyorgarlik, 2 daqiqa nutq.'),
            tf('The question types of IELTS changed completely in 2026.', 'FALSE', 'Faqat topshirish usuli (kompyuter) o‘zgardi, format o‘sha.'),
            gap('Listening and Reading each have ________ questions. (NUMBER)', ['40', 'forty'], 'Har birida 40 savol.'),
          ],
        },
        {
          id: 'i-bands', title: 'Band descriptorlar: 7, 8 va 9 farqi', level: 'Band 6+', minutes: 12,
          goal: 'Imtihonchi nimani baholashini va Band 9 aslida nimani anglatishini tushunish.',
          sections: [
            { h: 'Writing va Speaking’ning 4 mezoni', table: [
              ['Mezon', 'Band 7', 'Band 9'],
              ['Task Response / Fluency', 'Barcha qismga javob, aniq pozitsiya, ba’zan fikr umumiy qoladi', 'To‘liq, chuqur rivojlangan, har bir fikr asoslangan'],
              ['Coherence & Cohesion', 'Mantiqiy tartib, bog‘lovchilar ba’zan ortiqcha', 'Bog‘lanish sezilmaydi — tabiiy oqadi'],
              ['Lexical Resource', 'Kam uchraydigan so‘zlar, collocation’lar, kichik xatolar', 'Juda keng, aniq, tabiiy; xato deyarli yo‘q'],
              ['Grammar Range & Accuracy', 'Murakkab gaplar, ko‘p gap xatosiz', 'To‘liq erkinlik; xato juda kam va tasodifiy'],
            ] },
            { h: 'Umumiy band qanday hisoblanadi?', p: '4 ko‘nikma o‘rtachasi eng yaqin 0.5 ga yaxlitlanadi: .25 → yuqoriga (.5), .75 → keyingi butun songa. Masalan: 7 + 7.5 + 6.5 + 7 = 28 → 7.0; 6.5 + 6.5 + 6 + 6 = 25 → 6.25 → 6.5.' },
            { h: 'Listening/Reading: nechta to‘g‘ri javob?', table: [['Band', 'Listening (≈)', 'Reading Academic (≈)'], ['9', '39–40', '39–40'], ['8', '35–36', '35–36'], ['7', '30–31', '30–32'], ['6', '23–25', '23–26']] },
            { h: 'Band 9 sirlari', tone: 'tip', list: ['Murakkablik emas — ANIQLIK: har bir so‘z o‘z o‘rnida.', 'Bitta yaxshi fikrni chuqur rivojlantirish 3 ta yuzaki fikrdan afzal.', 'Yodlangan “shablon” iboralar (“In this day and age…”) bandni pasaytiradi.'] },
          ],
          practice: [
            mc('Overall: Listening 7, Reading 7.5, Writing 6, Speaking 6.5. What is the overall band?', ['6.5', '7', '6.75', '7.5'], 1, '27 / 4 = 6.75 → 7.'),
            mc('Overall: 6, 6, 6, 6.5. What is the overall band?', ['6', '6.5', '6.25', '7'], 0, '24.5 / 4 = 6.125 → 6.'),
            tf('Using many memorised phrases always increases your Lexical Resource score.', 'FALSE', 'Yodlangan iboralar imtihonchi tomonidan aniqlanadi va jazolanadi.'),
            mc('Which criterion is about linking ideas and paragraphing?', ['Lexical Resource', 'Coherence and Cohesion', 'Task Response', 'Grammatical Accuracy'], 1, 'Coherence & Cohesion — mantiq va bog‘lanish.'),
          ],
        },
      ],
    },

    // ───────── 2. Listening ─────────
    {
      id: 'i-listening', title: '2. Listening', tag: '40 savol',
      desc: 'To‘rt qism: kundalik suhbat → monolog → akademik muhokama → ma’ruza.',
      lessons: [
        {
          id: 'i-l1', title: 'Part 1: forma to‘ldirish, imlo va raqamlar', level: 'Band 5+', minutes: 15,
          goal: 'Part 1 dagi ism, manzil, sana, telefon va narxlarni xatosiz yozish.',
          sections: [
            { h: 'Eng ko‘p yo‘qotiladigan ballar', list: ['Harflab aytilgan ismlar: A /eɪ/, E /iː/, I /aɪ/, G /dʒiː/, J /dʒeɪ/ — eng ko‘p chalkashadi.', '“Double L” = LL, “double O” = OO.', 'Raqamlar: thirteen (13) / thirty (30) — urg‘uga quloq soling: thirTEEN, THIRty.', 'Telefon: 0 ni “oh” deb aytishadi.', 'Gapiruvchi fikrini o‘zgartiradi: “Tuesday… no, actually Wednesday is better” — oxirgi javob to‘g‘ri.'] },
            { h: 'So‘zlar chegarasi', p: '“NO MORE THAN TWO WORDS AND/OR A NUMBER” — bu 2 so‘z + 1 raqam degani. Chegaradan oshsa, javob noto‘g‘ri hisoblanadi. Imlo xatosi ham noto‘g‘ri.' },
            { h: 'Oldindan bashorat qiling', tone: 'tip', p: 'Har bo‘sh joy oldidan: bu raqammi, ismmi, otmi? “£____” — albatta raqam. “on ____ Street” — nom. 30 soniyada savollarni o‘qib, bashorat yozib qo‘ying.' },
          ],
          audio: {
            title: 'Booking a guitar course',
            names: { M: 'Receptionist', F: 'Caller' },
            script: [
              ['M', 'Good afternoon, Harbour Music School. How can I help?'],
              ['F', 'Hello. I’d like to book a place on the beginners’ guitar course for my son.'],
              ['M', 'Certainly. What’s your son’s name?'],
              ['F', 'It’s Daniel Fairweather. That’s F, A, I, R, W, E, A, T, H, E, R.'],
              ['M', 'Thanks. And how old is he?'],
              ['F', 'He’s thirteen. He’ll be fourteen in May.'],
              ['M', 'The course runs on Tuesdays… oh, sorry, I tell a lie — the beginners’ group has moved to Thursdays, from half past four.'],
              ['F', 'Thursday is fine. How much does it cost?'],
              ['M', 'It’s eighty-five pounds for the term, and we can lend him a guitar for an extra ten pounds.'],
              ['F', 'He has his own, thanks. And a contact number?'],
              ['M', 'Yes, please.'],
              ['F', 'It’s oh seven seven nine, double three, five, six, two, one.'],
            ],
          },
          practice: [
            gap('Student’s surname: ________', ['fairweather'], 'F-A-I-R-W-E-A-T-H-E-R.'),
            gap('Age: ________ (NUMBER)', ['13', 'thirteen'], '“He’s thirteen” — 14 bu kelajakdagi yosh.'),
            gap('Day of the lessons: ________', ['thursday', 'thursdays'], 'Avval Tuesday, keyin tuzatildi — Thursdays.'),
            gap('Cost for the term: £________', ['85', 'eighty-five', 'eighty five'], '“eighty-five pounds for the term”.'),
            gap('Phone: 0779 ________ (write the remaining digits)', ['335621', '33 5621', '335 621'], '“double three, five, six, two, one”.'),
          ],
          practiceNote: 'Avval savollarni o‘qing, keyin bir marta tinglang (haqiqiy imtihon kabi).',
        },
        {
          id: 'i-l2', title: 'Part 2: xarita va chalg‘ituvchilar (distractors)', level: 'Band 6+', minutes: 15,
          goal: 'Xarita/reja savollarida yo‘nalish iboralarini va “tuzoq” javoblarni ajratish.',
          sections: [
            { h: 'Yo‘nalish iboralari', ex: [['opposite the main entrance', 'asosiy kirish qarshisida'], ['adjacent to / next to the café', 'kafe yonida'], ['at the far end of the corridor', 'yo‘lakning eng oxirida'], ['to the left of the stairs as you come in', 'kirganingizda zinapoyaning chap tomonida'], ['in the north-east corner', 'shimoli-sharqiy burchakda'], ['just beyond the car park', 'avtoturargohdan sal narida']] },
            { h: 'Distractor qanday ishlaydi?', p: 'Gapiruvchi avval bitta variantni aytadi, keyin uni rad etadi yoki o‘zgartiradi. “The meeting room used to be on the ground floor, but it’s now upstairs.” — to‘g‘ri javob: upstairs. Kalit so‘zlar: but, however, actually, used to, not any more, instead.' },
            { h: 'Strategiya', tone: 'tip', list: ['Xaritada “siz shu yerdasiz” (You are here) belgisini toping — yo‘nalishlar shu nuqtadan aytiladi.', 'Savollar matn tartibida keladi.', 'MCQ da uchala variant ham tilga olinadi — qaysi biri RAD etilganini kuzating.'] },
          ],
          audio: {
            title: 'A tour of Greenfield Community Centre',
            names: { F: 'Guide' },
            script: [
              ['F', 'Welcome to Greenfield Community Centre. We’re standing at the main entrance, facing the reception desk.'],
              ['F', 'The café used to be on your right, but last year it moved to the far end of the building, next to the garden doors.'],
              ['F', 'Where the café was, we now have the children’s library.'],
              ['F', 'If you need the computer room, go up the stairs on your left; it’s the first door at the top.'],
              ['F', 'The sports hall is not in this building at all. It’s just beyond the car park, opposite the bus stop.'],
              ['F', 'And finally, many people ask about the lost property office. It isn’t at reception any more — it’s inside the security room, beside the lifts.'],
            ],
          },
          practice: [
            mc('Where is the café now?', ['to the right of the entrance', 'at the far end, next to the garden doors', 'upstairs', 'opposite the bus stop'], 1, '“used to be on your right, but… moved to the far end”.'),
            mc('What is now to the right of the entrance?', ['the café', 'the reception desk', 'the children’s library', 'the computer room'], 2, '“Where the café was, we now have the children’s library.”'),
            gap('The computer room is the first door at the top of the ________. (ONE WORD)', ['stairs'], '“go up the stairs on your left”.'),
            mc('The sports hall is…', ['inside the main building', 'next to the garden', 'opposite the bus stop', 'beside the lifts'], 2, '“just beyond the car park, opposite the bus stop”.'),
            gap('Lost property is now in the ________ room. (ONE WORD)', ['security'], 'Reception — eski joy (distractor).'),
          ],
        },
        {
          id: 'i-l3', title: 'Part 3: akademik muhokama va fikrni aniqlash', level: 'Band 6.5+', minutes: 15,
          goal: 'Ikki-uch kishining suhbatida kim nima deganini va kelishuvni aniqlash.',
          sections: [
            { h: 'Fikr bildirish va rozilik signallari', ex: [['That’s a fair point, but…', 'qisman rozilik → keyin e’tiroz'], ['I’m not entirely convinced.', 'rozi emas'], ['Exactly — that’s what I was thinking.', 'to‘liq rozi'], ['Shall we go with the survey, then?', 'qaror qabul qilinmoqda'], ['Let’s leave that for now.', 'bu fikr rad etildi / keyinga qoldirildi']] },
            { h: 'Matching (moslashtirish) savollari', p: 'Variantlar ro‘yxati (A–G) savollardan ko‘p bo‘ladi. Har bir savol uchun gapiruvchining YAKUNIY fikrini kuting — birinchi aytilgan so‘z ko‘pincha tuzoq.' },
            { h: 'Strategiya', tone: 'tip', p: 'Ovozlarni tez farqlang: tinglash boshida kim talaba, kim o‘qituvchi ekanini yozib oling. Variantlardagi so‘zlar audioda sinonim bilan aytiladi: “costly” → “it would eat up our budget”.' },
          ],
          audio: {
            title: 'Two students plan a research project',
            names: { M: 'Tom', F: 'Aziza' },
            script: [
              ['F', 'So, Tom, for our project on food waste, I thought we could interview local restaurant owners.'],
              ['M', 'That’s a fair point, but they’re very busy. I’m not convinced they’d give us much time.'],
              ['F', 'Hmm. What about an online survey of students, then?'],
              ['M', 'Exactly — that’s what I was thinking. It’s quick and we’d get far more responses.'],
              ['F', 'Agreed. The only problem is that people don’t always tell the truth about how much they throw away.'],
              ['M', 'True. Maybe we could add a small experiment — weigh the waste in the canteen for one week.'],
              ['F', 'I like that. It would give us hard data to compare with the survey.'],
              ['M', 'Let’s leave the restaurant interviews for now, then, and ask our tutor about the canteen.'],
            ],
          },
          practice: [
            mc('What does Tom think about interviewing restaurant owners?', ['It is the best method.', 'The owners may not have time.', 'It would be too expensive.', 'The tutor would not allow it.'], 1, '“they’re very busy… I’m not convinced”.'),
            mc('Why do they choose an online survey?', ['It is quick and gets many responses.', 'It gives exact measurements.', 'Their tutor suggested it.', 'Students always tell the truth.'], 0, '“quick and we’d get far more responses”.'),
            mc('What weakness of the survey does Aziza mention?', ['It takes too long.', 'People may not be honest.', 'Too few students would reply.', 'It is difficult to design.'], 1, '“people don’t always tell the truth”.'),
            gap('They will weigh the waste in the ________ for one week. (ONE WORD)', ['canteen'], '“weigh the waste in the canteen”.'),
            tf('They decide to cancel the restaurant interviews completely.', 'FALSE', '“leave… for now” — butunlay emas, keyinga qoldirildi.'),
          ],
        },
        {
          id: 'i-l4', title: 'Part 4: ma’ruza va konspekt to‘ldirish', level: 'Band 7+', minutes: 15,
          goal: 'Pauzasiz akademik monologda signpost so‘zlar yordamida joyni yo‘qotmaslik.',
          sections: [
            { h: 'Signpost (yo‘l ko‘rsatkich) iboralar', ex: [['Let’s turn now to…', 'yangi bo‘lim boshlanadi'], ['The key factor here is…', 'muhim ma’lumot keladi — tayyor turing'], ['In contrast, …', 'qarama-qarshi fikr'], ['This leads to…', 'natija'], ['To put it another way, …', 'paraphrase — javob shu yerda bo‘lishi mumkin']] },
            { h: 'Part 4 xususiyatlari', list: ['10 ta savol, ko‘pincha bitta konspekt/jadval.', 'Pauza yo‘q — bir savolni o‘tkazib yuborsangiz, darhol keyingisiga o‘ting.', 'Javob deyarli har doim audioda aytilgan so‘zning o‘zi, lekin savol matni paraphrase qilingan.', 'Grammatikani tekshiring: “a ____” — birlikdagi ot; “They are ____” — ko‘plik yoki sifat.'] },
          ],
          audio: {
            title: 'Lecture: The history of the bicycle',
            names: { M: 'Lecturer' },
            script: [
              ['M', 'Today I want to look at how the bicycle developed in the nineteenth century.'],
              ['M', 'The earliest machine, built in Germany in 1817, had no pedals at all. Riders pushed it along with their feet, and it was made almost entirely of wood.'],
              ['M', 'Let’s turn now to the 1870s, and the so-called penny-farthing. Its huge front wheel allowed greater speed, but the key problem here was safety: riders sat so high that a fall could cause serious injury.'],
              ['M', 'In contrast, the “safety bicycle” of the 1880s had two wheels of equal size and a chain that drove the back wheel.'],
              ['M', 'The final breakthrough was the air-filled tyre, which made riding far more comfortable. This leads to the bicycle boom of the 1890s, when cycling became especially popular among women, giving them a new sense of independence.'],
            ],
          },
          practice: [
            gap('The first bicycle (1817) was made mostly of ________. (ONE WORD)', ['wood'], '“made almost entirely of wood”.'),
            gap('Riders moved it by using their ________. (ONE WORD)', ['feet'], '“pushed it along with their feet”.'),
            gap('Main problem of the penny-farthing: ________ (ONE WORD)', ['safety'], '“the key problem here was safety”.'),
            gap('In the safety bicycle, a ________ drove the back wheel. (ONE WORD)', ['chain'], '“a chain that drove the back wheel”.'),
            gap('Air-filled tyres made cycling more ________. (ONE WORD)', ['comfortable'], '“far more comfortable”.'),
            gap('In the 1890s cycling gave women a feeling of ________. (ONE WORD)', ['independence'], '“a new sense of independence”.'),
          ],
        },
      ],
    },

    // ───────── 3. Reading ─────────
    {
      id: 'i-reading', title: '3. Reading', tag: '60 daqiqa',
      desc: 'Har matnga ≈20 daqiqa. Asosiy qurol — paraphrase’ni tanish.',
      lessons: [
        {
          id: 'i-r1', title: 'Skimming, scanning va paraphrase', level: 'Band 5.5+', minutes: 15,
          goal: 'Matnni tez ko‘zdan kechirish va savoldagi so‘zning matndagi sinonimini topish.',
          sections: [
            { h: 'Ikki tezlik', list: ['Skimming — 2–3 daqiqada har paragrafning 1–2 gapini o‘qib, umumiy g‘oyani tushunish.', 'Scanning — aniq ma’lumot (ism, yil, raqam, atama)ni qidirish; ko‘z matn bo‘ylab “sirpanadi”.'] },
            { h: 'Paraphrase — IELTS Reading’ning kaliti', table: [['Savolda', 'Matnda'], ['increased considerably', 'rose sharply / grew substantially'], ['children', 'young people / minors / under-16s'], ['is not certain', 'remains unclear / is still debated'], ['cheaper', 'less costly / more affordable'], ['old buildings', 'historic structures / older properties']] },
            { h: 'Strategiya', tone: 'tip', p: 'Avval savolni o‘qing, kalit so‘zning tagiga chizing, unga 2–3 sinonim o‘ylang. Ismlar va raqamlar paraphrase qilinmaydi — ular eng tez topiladigan “langar”.' },
          ],
          passage: {
            title: 'The Return of the Night Train',
            paragraphs: [
              ['A', 'For much of the late twentieth century, sleeper trains across Europe seemed to be in terminal decline. Cheap flights carried passengers between capitals in a couple of hours, and many rail operators withdrew their overnight services as unprofitable.'],
              ['B', 'Over the past decade, however, the picture has changed. Growing concern about the carbon emissions of air travel has persuaded a significant number of travellers to look again at rail. An overnight journey also saves the cost of a hotel room and delivers passengers directly to the centre of a city.'],
              ['C', 'Austria’s national operator was among the first to invest, buying second-hand carriages when others were scrapping them. Its network now links cities as far apart as Vienna, Paris and Hamburg, and newer trains offer small private cabins with their own showers.'],
              ['D', 'Nevertheless, obstacles remain. Track access charges vary from country to country, and a single route may cross several national systems, each with its own rules. Critics also point out that tickets are frequently more expensive than a budget flight, which limits the appeal for travellers on a tight budget.'],
            ],
          },
          practice: [
            mc('Which paragraph explains why sleeper trains became less common?', ['A', 'B', 'C', 'D'], 0, 'A: “withdrew… as unprofitable”.'),
            mc('In paragraph B, “a significant number of travellers” paraphrases…', ['all travellers', 'quite a lot of passengers', 'very few people', 'business travellers only'], 1, 'significant number = ancha ko‘p.'),
            tf('Austria bought new carriages for its first night trains.', 'FALSE', 'C: “buying second-hand carriages”.'),
            tf('Night-train tickets are often more costly than cheap flights.', 'TRUE', 'D: “frequently more expensive than a budget flight” — paraphrase.'),
            gap('Travellers on a night train do not need to pay for a ________ room. (ONE WORD)', ['hotel'], 'B: “saves the cost of a hotel room”.'),
            tf('Most European countries charge the same fee for using their tracks.', 'FALSE', 'D: “Track access charges vary”.'),
          ],
        },
        {
          id: 'i-r2', title: 'TRUE / FALSE / NOT GIVEN va YES / NO / NOT GIVEN', level: 'Band 6+', minutes: 15,
          goal: 'FALSE va NOT GIVEN ni ishonch bilan ajratish.',
          sections: [
            { h: 'Qoida', table: [['Javob', 'Qachon?'], ['TRUE / YES', 'Matn bayonotni (sinonim bilan) tasdiqlaydi.'], ['FALSE / NO', 'Matn aksini aytadi — ziddiyat bor.'], ['NOT GIVEN', 'Matnda bu haqda ma’lumot yo‘q yoki tasdiqlash/inkor etish uchun yetarli emas.']] },
            { h: 'Farq', p: 'T/F/NG — FAKTLAR haqida. Y/N/NG — MUALLIFNING FIKRI haqida (“the writer believes…”). Mantiq bir xil.' },
            { h: 'Tuzoqlar', list: ['Kuchli so‘zlar: all, always, never, only, the most, first — matnda “some”, “often” bo‘lsa, javob odatda FALSE.', 'O‘z bilimingizdan foydalanmang — faqat matn.', 'Matnda mavzu bor, lekin aynan shu detal yo‘q → NOT GIVEN.'] },
            { h: 'Tezkor test', tone: 'tip', p: 'O‘zingizdan so‘rang: “Matn buning aksini aytadimi?” Ha → FALSE. “Matn umuman bu haqda gapiradimi?” Yo‘q → NOT GIVEN.' },
          ],
          passage: {
            title: 'Bees in the City',
            paragraphs: [
              ['', 'Urban beekeeping has expanded rapidly in many European cities. In London alone, the number of registered hives more than doubled in ten years. Some scientists now warn, however, that this enthusiasm may harm wild bees. Honeybees compete with wild species for the same flowers, and where there are too many hives, the limited supply of nectar runs out. The researchers argue that planting more flowering trees and shrubs would do more for pollinators than adding hives. In the writer’s view, well-meaning city dwellers who want to help nature should start with a garden, not a beehive.'],
            ],
          },
          practice: [
            tf('The number of hives in London increased by over 100% in a decade.', 'TRUE', '“more than doubled in ten years”.'),
            tf('All scientists support urban beekeeping.', 'FALSE', '“Some scientists now warn…” — hammasi emas, ba’zilari qarshi.'),
            tf('Honey from city hives is of higher quality than country honey.', 'NOT GIVEN', 'Asal sifati haqida hech narsa yo‘q.'),
            tf('Wild bees and honeybees feed on the same flowers.', 'TRUE', '“compete… for the same flowers”.'),
            mc('YES/NO/NOT GIVEN: The writer thinks people should plant gardens before keeping bees.', ['YES', 'NO', 'NOT GIVEN'], 0, '“should start with a garden, not a beehive”.'),
            mc('YES/NO/NOT GIVEN: The writer believes city beekeepers are selfish.', ['YES', 'NO', 'NOT GIVEN'], 1, 'Muallif ularni “well-meaning” (yaxshi niyatli) deydi — aksi.'),
          ],
        },
        {
          id: 'i-r3', title: 'Matching headings (sarlavha tanlash)', level: 'Band 6.5+', minutes: 15,
          goal: 'Paragrafning asosiy g‘oyasini detallardan ajratish.',
          sections: [
            { h: 'Usul', list: ['Sarlavhalarni emas, avval paragrafni o‘qing: 1-gap, oxirgi gap va o‘rtadagi “However/But” dan keyingi gap.', 'Paragraf g‘oyasini o‘zbekcha 3–4 so‘z bilan yozing, keyin sarlavhaga solishtiring.', 'Bitta so‘z mos kelgani — tuzoq. Sarlavha BUTUN paragrafni qamrashi kerak.', 'Ishlatilgan sarlavhani o‘chiring; qo‘shimcha (ortiqcha) sarlavhalar doim bo‘ladi.'] },
            { h: 'Strategiya', tone: 'tip', p: 'Bu savol turini birinchi ishlang: paragraflarni o‘qib chiqqaningiz boshqa savollarda ham vaqt tejaydi.' },
          ],
          passage: {
            title: 'The Science of Queues',
            paragraphs: [
              ['A', 'Every year, people in large cities spend days of their lives waiting in lines. Banks, airports and theme parks have therefore hired mathematicians to study queues and reduce the time customers waste.'],
              ['B', 'Yet researchers have discovered that the actual length of a wait matters less than how it feels. Unoccupied time feels longer than occupied time, which is why lifts have mirrors and theme parks put screens along their queues.'],
              ['C', 'Fairness is equally important. A single “serpentine” line feeding several counters makes customers happier than separate lines, even when the average wait is identical, because nobody watches a neighbouring queue move faster.'],
              ['D', 'Technology may eventually remove physical queues altogether. Some restaurants already send a text message when a table is ready, allowing diners to wait wherever they like.'],
            ],
          },
          practice: [
            mc('Paragraph A', ['Why organisations study waiting', 'A future without lines', 'Perception versus reality', 'The importance of equal treatment'], 0, 'A: banklar va aeroportlar matematiklar yollaydi — sabab.'),
            mc('Paragraph B', ['Why organisations study waiting', 'A future without lines', 'Perception versus reality', 'The cost of waiting'], 2, 'B: haqiqiy vaqt emas, “how it feels” muhim.'),
            mc('Paragraph C', ['Faster counters', 'The importance of equal treatment', 'Customer complaints', 'Perception versus reality'], 1, 'C: Fairness — adolat.'),
            mc('Paragraph D', ['Restaurants that are too busy', 'A future without lines', 'The price of technology', 'Why organisations study waiting'], 1, 'D: “remove physical queues altogether”.'),
            tf('Mirrors in lifts are intended to make the wait feel shorter.', 'TRUE', 'B: unoccupied time feels longer → mirrors.'),
          ],
        },
        {
          id: 'i-r4', title: 'Summary, sentence va diagram completion', level: 'Band 6.5+', minutes: 15,
          goal: 'Bo‘sh joyga matndan aynan so‘zni grammatik to‘g‘ri olib qo‘yish.',
          sections: [
            { h: 'Qadamlar', list: ['So‘z chegarasini o‘qing (ONE WORD ONLY / NO MORE THAN TWO WORDS).', 'Bo‘sh joyning grammatik turi: ot, fe’l, sifat? Birlik yoki ko‘plik?', 'Summary odatda matnning BIR qismini qamraydi — o‘sha qismni toping.', 'So‘zni matndan aynan ko‘chiring — shaklini o‘zgartirmang.', 'Agar variantlar ro‘yxati (A–H) berilsa — sinonim qidiring, matndagi so‘z ro‘yxatda bo‘lmasligi mumkin.'] },
          ],
          passage: {
            title: 'How Glass Is Recycled',
            paragraphs: [
              ['', 'Collected bottles and jars are first taken to a treatment plant, where they are sorted by colour, because clear, green and brown glass cannot be mixed without affecting the final product. Labels, metal caps and other contaminants are then removed. Next, the glass is crushed into small pieces known as cullet. The cullet is mixed with sand, soda ash and limestone and melted in a furnace at around 1,500°C. Because cullet melts at a lower temperature than raw materials, using it reduces energy consumption considerably. Finally, the molten glass is poured into moulds to form new containers, which can return to shop shelves in as little as thirty days.'],
            ],
          },
          practice: [
            gap('First, glass is sorted according to its ________. (ONE WORD)', ['colour', 'color'], '“sorted by colour”.'),
            gap('Crushed glass pieces are called ________. (ONE WORD)', ['cullet'], '“known as cullet”.'),
            gap('Cullet is combined with sand, soda ash and ________. (ONE WORD)', ['limestone'], '“sand, soda ash and limestone”.'),
            gap('Using cullet saves ________ because it melts at a lower temperature. (ONE WORD)', ['energy'], '“reduces energy consumption”.'),
            gap('The liquid glass is poured into ________. (ONE WORD)', ['moulds', 'molds'], '“poured into moulds”.'),
            gap('New containers may be back in shops within ________ days. (NUMBER)', ['thirty', '30'], '“as little as thirty days”.'),
          ],
        },
        {
          id: 'i-r5', title: 'Multiple choice, matching features va vaqt', level: 'Band 7+', minutes: 15,
          goal: 'Uzun MCQ da noto‘g‘ri variantlarni chiqarib tashlash va 60 daqiqani to‘g‘ri taqsimlash.',
          sections: [
            { h: 'MCQ: “chiqarib tashlash” usuli', list: ['Matnda bor, lekin savolga javob bermaydigan variant — eng keng tarqalgan tuzoq.', 'Juda umumiy yoki juda kuchli (always, completely) variantlarga ehtiyot bo‘ling.', '“The writer’s purpose” savoli — butun paragrafning maqsadi: to criticise, to compare, to explain, to illustrate.'] },
            { h: 'Matching features (olim → fikr)', p: 'Ismlarni matnda belgilang (scanning), har bir ism atrofidagi 2–3 gapni o‘qing. Bitta ism bir necha marta ishlatilishi mumkin — ko‘rsatmani o‘qing.' },
            { h: 'Vaqt rejasi (60 daqiqa)', table: [['Matn', 'Vaqt', 'Izoh'], ['Passage 1', '17 daqiqa', 'Eng oson — tez yuring'], ['Passage 2', '20 daqiqa', 'O‘rtacha'], ['Passage 3', '23 daqiqa', 'Eng qiyin, ko‘pincha Y/N/NG va MCQ']] },
            { h: 'Band 8–9 uchun', tone: 'tip', p: 'Bitta savolga 2 daqiqadan ko‘p vaqt sarflamang — belgi qo‘yib, oxirida qayting. Kompyuterda hech qachon javobsiz qoldirmang: noto‘g‘ri javob uchun ball ayirilmaydi.' },
          ],
          passage: {
            title: 'Who Invented the Telephone?',
            paragraphs: [
              ['', 'Few questions in the history of technology have produced as much argument. Alexander Graham Bell received the first US patent in 1876, but Elisha Gray filed a similar design with the patent office on the very same day. Historian Mara Linden argues that Bell may have seen Gray’s documents, although she admits the evidence is “suggestive rather than conclusive”. Engineer Paul Ostrow takes a different view: in his opinion, invention is rarely the work of one person, and the telephone emerged from decades of shared experiments. Meanwhile, the Italian inventor Antonio Meucci had demonstrated a voice device years earlier, but could not afford to renew his provisional patent. For Ostrow, Meucci’s story shows how money, not only genius, decides who is remembered.'],
            ],
          },
          practice: [
            mc('What does Linden believe?', ['Bell definitely copied Gray.', 'Bell possibly saw Gray’s design.', 'Gray invented the telephone first.', 'The patent office made an error.'], 1, '“may have seen… suggestive rather than conclusive” — ehtimol.'),
            mc('Ostrow thinks that inventions…', ['are usually made by one genius', 'develop through the work of many people', 'should not be patented', 'were faster in the past'], 1, '“rarely the work of one person… shared experiments”.'),
            mc('Why does the writer mention Meucci?', ['to prove Bell was dishonest', 'to illustrate the role of money in recognition', 'to compare Italian and US law', 'to criticise Ostrow'], 1, '“money, not only genius, decides who is remembered”.'),
            tf('Bell and Gray submitted their designs on the same day.', 'TRUE', '“on the very same day”.'),
            tf('Meucci’s device was more advanced than Bell’s.', 'NOT GIVEN', 'Qurilmalar solishtirilmagan.'),
          ],
        },
      ],
    },

    // ───────── 4. Writing Task 1 ─────────
    {
      id: 'i-w1', title: '4. Writing Task 1 (Academic)', tag: '150+ so‘z',
      desc: 'Grafik, jadval, diagramma, jarayon va xarita — 20 daqiqada.',
      lessons: [
        {
          id: 'i-w1a', title: 'Tuzilma va overview — Band 7 kaliti', level: 'Band 6+', minutes: 15,
          goal: 'Task 1 ni 4 paragrafda yozish va aniq overview berish.',
          sections: [
            { h: '4 paragraf tuzilmasi', table: [['Paragraf', 'Mazmun', 'Hajm'], ['1. Introduction', 'Topshiriqni paraphrase qiling (1 gap)', '20–30 so‘z'], ['2. Overview', '2 ta eng asosiy tendensiya, RAQAMSIZ', '30–40 so‘z'], ['3. Details 1', 'Birinchi guruh ma’lumot + raqamlar', '50–60 so‘z'], ['4. Details 2', 'Ikkinchi guruh + taqqoslash', '50–60 so‘z']] },
            { h: 'Overview’siz Band 6 dan oshmaysiz', p: 'Overview — umumiy manzara: eng kattasi/kichigi, umumiy o‘sish yoki pasayish, eng katta o‘zgarish. Uni “Overall, …” bilan boshlang. Task 1 da xulosa (conclusion) va shaxsiy fikr YOZILMAYDI.' },
            { h: 'Paraphrase introduction', ex: [['The graph shows the number of visitors… → The line graph illustrates how many people visited…', ''], ['from 2000 to 2020 → over a twenty-year period beginning in 2000', ''], ['in three countries → in Japan, Brazil and Canada', '']] },
            { h: 'Namuna', modelLabel: 'Introduction + Overview (Band 8)', model: ['The bar chart compares the number of visitors, in thousands, to three museums in one city in 2015, 2020 and 2025.', 'Overall, the Science Museum was consistently the most popular attraction, while the Art Gallery attracted the fewest visitors in most years. All three venues saw a dip in 2020, followed by a strong recovery, with each reaching its highest figure in 2025.'] },
          ],
          practice: [
            tf('A Task 1 overview should include detailed numbers.', 'FALSE', 'Overview — umumiy tendensiya, raqamlar detallarda.'),
            tf('You should give your personal opinion at the end of Task 1.', 'FALSE', 'Academic Task 1 — faqat ma’lumot tavsifi.'),
            mc('Which sentence is the best overview?', ['In 2015, 120,000 people visited the Science Museum.', 'Overall, the Science Museum was the most visited, and all three venues grew by 2025.', 'I think museums are very important.', 'The chart shows three museums.'], 1, 'Umumiy, raqamsiz, ikki asosiy tendensiya.'),
            mc('The best paraphrase of “The graph shows…” is…', ['The graph shows…', 'The line graph illustrates…', 'In this graph I can see…', 'Graph is about…'], 1, '“illustrates / compares / depicts” — aniq fe’l.'),
          ],
        },
        {
          id: 'i-w1b', title: 'Trend tili: line graph', level: 'Band 6.5+', minutes: 15,
          goal: 'O‘sish, pasayish va barqarorlikni turli grammatik shakllarda ifodalash.',
          sections: [
            { h: 'Fe’l + ravish ↔ sifat + ot', table: [['Fe’l + ravish', 'Sifat + ot'], ['rose sharply', 'a sharp rise'], ['fell slightly', 'a slight fall'], ['increased steadily', 'a steady increase'], ['declined dramatically', 'a dramatic decline'], ['fluctuated', 'a period of fluctuation'], ['remained stable / levelled off', 'a plateau']] },
            { h: 'Yuqori nuqta va raqamlar', ex: [['peaked at 80% in 2010', 'cho‘qqiga chiqdi'], ['hit a low of 12 million', 'eng past nuqta'], ['more than doubled / almost tripled', 'ikki/uch baravar'], ['rose from 20 to 35, an increase of 15 points', 'farqni ko‘rsatish'], ['by contrast / whereas / while', 'taqqoslash']] },
            { h: 'Band 7+ uchun', tone: 'tip', p: 'Bir xil fe’lni takrorlamang; “a” va “the” ga e’tibor bering (“there was a sharp rise”, “the figure for Japan”). Vaqt ko‘rsatkichi o‘tgan bo‘lsa — Past Simple; kelajak prognozi — “is expected/predicted to reach”.' },
          ],
          practice: [
            mc('Choose the correct noun phrase: “Sales ___ in March.”', ['saw a sharp rise', 'had a sharply rise', 'rose sharp', 'were sharp rising'], 0, 'saw a sharp rise — sifat + ot.'),
            gap('Prices rose from 10 to 30, which means they ________. (ONE WORD: …-led)', ['tripled', 'trebled'], '10 → 30 = uch baravar.'),
            mc('For a prediction to 2040 you should write…', ['rose to', 'is projected to rise to', 'has risen to', 'rising to'], 1, 'Kelajak prognozi — is projected/expected to.'),
            gap('The figure ________ at 75% in 2015 and then fell. (ONE WORD: reached its highest point)', ['peaked'], 'peaked at — eng yuqori nuqta.'),
            mc('Which linker shows contrast?', ['Furthermore', 'Whereas', 'Similarly', 'As a result'], 1, 'whereas — qarama-qarshilik.'),
          ],
          task: { type: 'write', minWords: 150, prompt: 'The line graph shows the percentage of households in a country that owned a car, a computer and a mobile phone between 2000 and 2025. Car: 60% → 64% → 66% (slow rise). Computer: 30% → 70% → 72% (sharp rise, then levelling off). Mobile phone: 20% → 85% → 98% (dramatic rise). Summarise the information by selecting and reporting the main features, and make comparisons where relevant.' },
        },
        {
          id: 'i-w1c', title: 'Bar chart, jadval va pie chart: taqqoslash', level: 'Band 6.5+', minutes: 15,
          goal: 'Ko‘p raqamli ma’lumotni guruhlab, taqqoslab yozish.',
          sections: [
            { h: 'Guruhlash — eng muhim qadam', p: 'Har raqamni ketma-ket sanab chiqmang. O‘xshashlarni birlashtiring: “The two largest categories were…”, “Spending on food and housing showed similar patterns”.' },
            { h: 'Taqqoslash iboralari', ex: [['twice as many students as…', 'ikki baravar ko‘p'], ['a quarter of / just under a third of', 'ulush (pie chart)'], ['the vast majority / a small minority', 'ko‘pchilik / ozchilik'], ['X was the second most popular…', 'ikkinchi o‘rin'], ['accounted for 40% of the total', '…ni tashkil etdi'], ['compared with / in comparison to', 'solishtirganda']] },
            { h: 'Foizlar', table: [['Foiz', 'Ibora'], ['25%', 'a quarter'], ['33%', 'a third'], ['50%', 'half'], ['67%', 'two thirds'], ['48%', 'just under half'], ['76%', 'roughly three quarters']] },
            { h: 'Grammatika', tone: 'tip', p: '“The number of” + sanaladigan ot (people, cars); “the amount of” + sanalmaydigan ot (water, money); “the proportion/percentage of” — foiz uchun.' },
          ],
          practice: [
            mc('“___ of water used by farms rose.”', ['The number', 'The amount', 'The many', 'The few'], 1, 'water — sanalmaydi → amount.'),
            mc('52% is best described as…', ['just over half', 'a quarter', 'the vast majority', 'two thirds'], 0, '52% ≈ just over half.'),
            mc('Students: 400 (city A), 200 (city B). Which is correct?', ['City A had twice as many students as City B.', 'City A had two times more students than City B was.', 'City B had double students.', 'City A had as many students than B.'], 0, 'twice as many … as.'),
            gap('Transport ________ for 15% of total spending. (ONE WORD)', ['accounted'], 'accounted for — tashkil etdi.'),
          ],
          task: { type: 'write', minWords: 150, prompt: 'The table shows the average weekly hours spent on four activities by teenagers in 2015 and 2025. Social media: 6 → 15. Sport: 7 → 5. Reading for pleasure: 5 → 3. Homework: 9 → 10. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.' },
        },
        {
          id: 'i-w1d', title: 'Process va map (jarayon va xarita)', level: 'Band 7+', minutes: 15,
          goal: 'Passive voice va ketma-ketlik bilan jarayonni, o‘zgarish tili bilan xaritani tasvirlash.',
          sections: [
            { h: 'Process: passive + sequencers', ex: [['First, the beans are harvested and dried in the sun.', ''], ['Once they have been cleaned, they are roasted at 200°C.', ''], ['Following this, the beans are ground into a fine powder.', ''], ['Finally, the coffee is packed and distributed to shops.', '']] },
            { h: 'Process overview', p: '“Overall, the process consists of eight stages, beginning with … and ending with …” yoki tabiiy jarayon bo‘lsa: “It is a cyclical process with no clear start or end.”' },
            { h: 'Map: o‘zgarishlar tili', ex: [['The forest was cleared to make way for a housing estate.', ''], ['A new road was constructed linking the town to the coast.', ''], ['The old factory was demolished and replaced by a shopping centre.', ''], ['The park was extended to the north.', ''], ['The village remained largely unchanged in the south.', '']] },
            { h: 'Strategiya', tone: 'tip', p: 'Xaritada vaqt o‘tgan bo‘lsa — Past Simple Passive (“was built”), hozirgi holat bilan solishtirsa — Present Perfect (“has been converted”).' },
          ],
          practice: [
            mc('Choose the correct passive: “Workers ___ the bottles.” → “The bottles ___ by workers.”', ['are filled', 'fill', 'are fill', 'filling'], 0, 'be + V3: are filled.'),
            mc('Best sequencer to start the final stage:', ['Firstly', 'Finally', 'Meanwhile', 'Moreover'], 1, 'Finally — oxirgi bosqich.'),
            gap('The old school was ________ and replaced by flats. (ONE WORD: knocked down)', ['demolished'], 'demolished = buzib tashlandi.'),
            mc('“The trees ___ to make way for a car park.”', ['were cut down', 'cut down', 'were cutted', 'have cut'], 0, 'Past Simple Passive.'),
            tf('A process diagram overview should mention the number of stages.', 'TRUE', 'Masalan: “consists of six main stages”.'),
          ],
        },
      ],
    },

    // ───────── 5. Writing Task 2 ─────────
    {
      id: 'i-w2', title: '5. Writing Task 2 (Essay)', tag: '250+ so‘z',
      desc: 'Yozma balning uchdan ikki qismi shu yerda.',
      lessons: [
        {
          id: 'i-w2a', title: 'Insho turlari va aniq pozitsiya (thesis)', level: 'Band 6+', minutes: 15,
          goal: '5 turdagi savolni tanish va har biriga to‘g‘ri tuzilma tanlash.',
          sections: [
            { h: '5 turdagi savol', table: [['Tur', 'Savol', 'Tuzilma'], ['Opinion', 'To what extent do you agree or disagree?', 'Aniq pozitsiya; 2 ta asos paragrafi'], ['Discussion', 'Discuss both views and give your opinion.', '1-fikr → 2-fikr (o‘zingizniki) → xulosa'], ['Advantages / Disadvantages', 'Do the advantages outweigh the disadvantages?', 'Qaysi biri ustunligini aniq ayting'], ['Problem / Solution', 'What are the causes/problems and solutions?', 'Sabablar → yechimlar'], ['Two-part (direct)', 'Why is this? Is it positive or negative?', 'Har bir savolga alohida paragraf']] },
            { h: 'Thesis — kirish qismidagi eng muhim gap', p: 'Kirish = mavzuni paraphrase + thesis (javobingiz). Masalan: “While online learning offers flexibility, I firmly believe that it cannot fully replace face-to-face teaching.” Pozitsiya xulosada ham bir xil bo‘lishi shart.' },
            { h: 'Band 7+ uchun', tone: 'tip', list: ['Savolning HAR qismiga javob bering (“Discuss both views AND give your opinion”).', 'Rejaga 5 daqiqa ajrating — reja Band 7 va 6 orasidagi asosiy farq.', '“Agree or disagree” da “qisman roziman” mumkin — lekin aniq tushuntiring.'] },
          ],
          practice: [
            mc('“Some say X, others say Y. Discuss both views and give your opinion.” This is a…', ['Opinion essay', 'Discussion essay', 'Problem/solution essay', 'Two-part question'], 1, 'Discuss both views — discussion.'),
            mc('Which is the clearest thesis?', ['There are many advantages and disadvantages.', 'This essay will talk about the topic.', 'I firmly believe that the benefits of remote work outweigh its drawbacks.', 'Nowadays, technology is everywhere.'], 2, 'Aniq pozitsiya.'),
            tf('In a discussion essay you can skip your own opinion if you discuss both views well.', 'FALSE', 'Savol fikringizni so‘rasa — majburiy, aks holda Task Response pasayadi.'),
            mc('“Why is this happening? What can be done?” — how many body paragraphs are ideal?', ['one', 'two', 'four', 'five'], 1, 'Har bir savolga bittadan.'),
          ],
        },
        {
          id: 'i-w2b', title: 'Kuchli paragraf: PEEL usuli', level: 'Band 6.5+', minutes: 15,
          goal: 'Har bir asosiy paragrafni chuqur rivojlantirish.',
          sections: [
            { h: 'PEEL', table: [['Qism', 'Vazifa', 'Namuna'], ['Point', 'Asosiy fikr (topic sentence)', 'The main advantage of studying abroad is the development of independence.'], ['Explain', 'Nega? Qanday?', 'Living far from family forces young people to manage money, time and problems on their own.'], ['Example', 'Aniq misol', 'A student in London, for instance, must find accommodation and deal with bills without parental help.'], ['Link', 'Savolga qaytish', 'Such skills are arguably more valuable in later life than any qualification.']] },
            { h: 'Misol turlari', list: ['Umumiy hayotiy vaziyat (“a student who…”).', 'Mamlakat siyosati (“In Finland, where…”).', 'Natija/statistika (“studies suggest…” — o‘ylab topilgan raqamlarni ishlatmang).'] },
            { h: 'Band 8–9', tone: 'tip', p: 'Bitta paragrafda 1 ta asosiy fikr. Ko‘p fikrni sanab chiqish (listing) — Band 6 belgisi. Fikrni “so‘roq qiling”: bu har doim to‘g‘rimi? Kim uchun? Qanday sharoitda?' },
          ],
          practice: [
            mc('Which is the best topic sentence?', ['Technology.', 'There are many reasons for this, for example, many.', 'One significant drawback of fast fashion is its environmental impact.', 'I will now talk about another point.'], 2, 'Aniq bitta fikr.'),
            mc('What should come after the topic sentence?', ['A new unrelated idea', 'An explanation of why the point is true', 'The conclusion', 'A question to the reader'], 1, 'Explain.'),
            tf('Listing many ideas in one paragraph is a sign of a high band.', 'FALSE', 'Chuqurlik — yuqori band, ro‘yxat — past.'),
          ],
          task: { type: 'write', minWords: 120, prompt: 'Write ONE body paragraph (PEEL) for this essay: “Some people believe that all young people should do unpaid community work in their free time. To what extent do you agree or disagree?”' },
        },
        {
          id: 'i-w2c', title: 'Cohesion: bog‘lovchilarni tabiiy ishlatish', level: 'Band 7+', minutes: 12,
          goal: 'Har gapni “Moreover” bilan boshlamasdan mantiqiy oqim yaratish.',
          sections: [
            { h: 'Bog‘lanishning 3 usuli', list: ['Bog‘lovchilar: however, therefore, in contrast — me’yorida (paragrafda 2–3 ta).', 'Olmosh va ishora: this, these, such, the former/the latter — “This trend…”, “Such measures…”.', 'Sinonim va umumlashtiruvchi otlar: “This problem / this approach / these changes”.'] },
            { h: 'Ortiqcha bog‘lovchi — Band 6 belgisi', ex: [['✗ Firstly, … Secondly, … Moreover, … Furthermore, … In addition, …', 'mexanik'], ['✓ Governments could tax sugary drinks. Such a measure would not only reduce consumption but also raise funds for health campaigns.', 'tabiiy']] },
            { h: 'Aniq ma’no', table: [['Ma’no', 'Iboralar'], ['Qo‘shimcha', 'Moreover, Not only… but also, Equally,'], ['Qarshilik', 'However, Nevertheless, Admittedly, … yet'], ['Sabab-natija', 'Consequently, As a result, This means that, thereby'], ['Misol', 'For instance, A case in point is, such as'], ['Shart', 'Provided that, Unless, As long as']] },
          ],
          practice: [
            mc('“Cars cause pollution. ___, they are essential in rural areas.”', ['Therefore', 'Nevertheless', 'For instance', 'Similarly'], 1, 'Qarama-qarshilik.'),
            mc('Which uses reference cohesion?', ['Many cities have banned cars. This policy has reduced pollution.', 'Many cities have banned cars. Many cities have less pollution.', 'Firstly cars. Secondly pollution.', 'Cars, moreover, pollution.'], 0, '“This policy” oldingi gapga ishora qiladi.'),
            gap('“Prices rose; ________, demand fell.” (ONE WORD: natija)', ['consequently', 'therefore', 'thus'], 'consequently/therefore.'),
            tf('Starting every sentence with a linking word improves Coherence and Cohesion.', 'FALSE', 'Mexanik ishlatish bandni pasaytiradi.'),
          ],
        },
        {
          id: 'i-w2d', title: 'Lexical Resource: akademik collocation’lar', level: 'Band 7+', minutes: 15,
          goal: 'Eng ko‘p uchraydigan IELTS mavzulari uchun aniq va tabiiy so‘z birikmalari.',
          sections: [
            { h: 'Mavzular bo‘yicha', table: [['Mavzu', 'Collocation’lar'], ['Education', 'acquire practical skills · rote learning · tuition fees · lifelong learning · academic performance'], ['Environment', 'carbon footprint · renewable energy · tackle climate change · deforestation · sustainable development'], ['Technology', 'digital literacy · screen time · data privacy · automation of jobs · remote working'], ['Health', 'sedentary lifestyle · obesity rates · preventive healthcare · mental well-being · balanced diet'], ['Work', 'job satisfaction · work–life balance · career prospects · gig economy · unemployment rate'], ['Society', 'ageing population · urban sprawl · cost of living · social cohesion · income inequality']] },
            { h: 'Oddiy → aniq', ex: [['very important → crucial / vital / of paramount importance', ''], ['bad effect → detrimental / adverse effect', ''], ['big problem → a pressing / serious issue', ''], ['think → argue / maintain / contend', ''], ['get → obtain / acquire / gain', ''], ['a lot of → a considerable number of / a great deal of', '']] },
            { h: 'Ehtiyot bo‘ling', tone: 'tip', p: 'Ma’nosini aniq bilmagan “katta” so‘zni ishlatmang — noto‘g‘ri ishlatilgan murakkab so‘z oddiy so‘zdan yomonroq. Collocation’ni lug‘atda (Oxford Collocations) tekshiring: “make a decision”, lekin “do research”.' },
          ],
          vocab: [['detrimental', 'zararli'], ['mitigate', 'yumshatmoq, kamaytirmoq'], ['exacerbate', 'kuchaytirmoq (yomonlashtirmoq)'], ['alleviate', 'yengillashtirmoq'], ['unprecedented', 'misli ko‘rilmagan'], ['viable', 'amalga oshirsa bo‘ladigan'], ['incentive', 'rag‘bat'], ['compulsory', 'majburiy']],
          practice: [
            mc('Choose the natural collocation: “to ___ climate change”', ['tackle', 'make', 'do', 'solve up'], 0, 'tackle climate change.'),
            mc('“A ___ lifestyle” (little physical activity)', ['sedentary', 'sitting', 'lazy-full', 'stationary'], 0, 'sedentary lifestyle.'),
            mc('The best academic replacement for “bad effect”:', ['negative-ish effect', 'detrimental effect', 'baddest effect', 'very bad effect'], 1, 'detrimental effect.'),
            gap('“Long working hours can harm your work–life ________.” (ONE WORD)', ['balance'], 'work–life balance.'),
            mc('Which verb means “make a problem worse”?', ['alleviate', 'mitigate', 'exacerbate', 'tackle'], 2, 'exacerbate — yomonlashtirmoq.'),
            mc('“to ___ research”', ['make', 'do', 'take', 'have'], 1, 'do research (make emas).'),
          ],
        },
        {
          id: 'i-w2e', title: 'Grammar Range: Band 8 gap tuzilmalari', level: 'Band 7.5+', minutes: 15,
          goal: 'Murakkab tuzilmalarni XATOSIZ va o‘rinli qo‘llash.',
          sections: [
            { h: '6 ta kuchli tuzilma', ex: [['Were governments to invest more, unemployment would fall.', 'inversion + shart'], ['What concerns many parents is the amount of screen time.', 'cleft sentence'], ['Having considered both sides, I believe…', 'participle clause'], ['Not only does this policy save money, but it also protects jobs.', 'inversion'], ['It is often argued that…, yet this view overlooks…', 'hedging + qarshi fikr'], ['Children who are exposed to reading early tend to perform better.', 'relative clause']] },
            { h: 'Uzbek o‘quvchilarining eng ko‘p xatolari', table: [['✗', '✓'], ['People is…', 'People are…'], ['the most important problem of nowadays', 'the most pressing problem today'], ['In my opinion, I think…', 'In my opinion, … (takrorlamang)'], ['informations, advices, knowledges', 'information, advice, knowledge (sanalmaydi)'], ['Although…, but…', 'Although…, … (but olib tashlanadi)'], ['discuss about', 'discuss (predlogsiz)']] },
            { h: 'Qoida', tone: 'tip', p: 'Band 7 uchun: “a variety of complex structures” + “frequent error-free sentences”. Band 8+ uchun: “the majority of sentences are error-free”. Ya’ni avval aniqlik, keyin murakkablik.' },
          ],
          practice: [
            mc('Correct the sentence: “Although it is expensive, but it is worth it.”', ['Although it is expensive, it is worth it.', 'Although it is expensive but worth it.', 'Although expensive, but it is worth.', 'No change'], 0, 'although + but birga ishlatilmaydi.'),
            mc('Choose the correct inversion:', ['Not only it reduces costs, but also…', 'Not only does it reduce costs, but it also…', 'Not only reduces it costs…', 'Not only it does reduce…'], 1, 'Not only + yordamchi fe’l + ega.'),
            mc('Choose the correct form:', ['They gave me many useful advices.', 'They gave me much useful advice.', 'They gave me an useful advice.', 'They gave me advices useful.'], 1, 'advice — sanalmaydi.'),
            mc('“___ to invest more, the problem would be solved.”', ['Were the government', 'If the government were be', 'Was government', 'The government were'], 0, 'Were + ega + to-infinitive — inversion.'),
            gap('“We need to ________ this issue.” (ONE WORD, no preposition: muhokama qilmoq)', ['discuss'], 'discuss (about emas).'),
          ],
        },
        {
          id: 'i-w2f', title: 'Band 9 namuna insho va tahlil', level: 'Band 8+', minutes: 20,
          goal: 'To‘liq Band 9 inshoni o‘qib, nima uchun yuqori baholanishini tushunish va o‘zingiz yozish.',
          sections: [
            { h: 'Savol', p: 'Some people think that the best way to reduce crime is to give longer prison sentences. Others, however, believe there are better alternative ways of reducing crime. Discuss both views and give your opinion.' },
            { h: 'Namuna insho', modelLabel: 'Model essay (≈300 words)', model: [
              'How societies should respond to crime is a perennial question. While some argue that harsher prison terms are the most effective deterrent, I am convinced that tackling the root causes of offending is a far more successful long-term strategy.',
              'Those who favour longer sentences make a reasonable case. Removing offenders from society for extended periods clearly prevents them from committing further crimes during that time, and the prospect of years behind bars may discourage some people from breaking the law in the first place. For victims, too, a lengthy sentence can represent a sense of justice that shorter punishments fail to provide.',
              'Nevertheless, this approach has serious limitations. Prisons frequently function as “schools of crime”, where young first-time offenders form connections with hardened criminals, and many leave with fewer prospects than when they entered. Moreover, deterrence assumes that offenders weigh up consequences rationally, whereas a significant proportion of crimes are committed impulsively or under the influence of drugs. Alternatives such as education programmes in prisons, drug rehabilitation and community-based sentences address these underlying factors. Norway, which prioritises rehabilitation, has one of the lowest reoffending rates in Europe, suggesting that changing behaviour is more effective than simply punishing it.',
              'In conclusion, although longer sentences may be justified for the most dangerous criminals, I believe that a system centred on prevention and rehabilitation offers a more humane and, ultimately, more effective way to make communities safer.',
            ] },
            { h: 'Nima uchun Band 9?', list: ['Task Response: ikkala fikr muhokama qilingan, pozitsiya kirish va xulosada bir xil.', 'Coherence: har paragraf bitta g‘oya; “Nevertheless”, “Moreover”, “whereas” me’yorida.', 'Lexis: perennial, deterrent, root causes, hardened criminals, reoffending rates — aniq va tabiiy.', 'Grammar: relative clauses, passive, participle, murakkab taqqoslash — xatosiz.', 'Misol (Norway) fikrni qo‘llab-quvvatlaydi va “suggesting that” bilan ehtiyotkor (hedging).'] },
          ],
          task: { type: 'write', minWords: 250, prompt: 'Some people believe that technology has made our lives more complicated, while others think it has made life easier. Discuss both views and give your own opinion. (40 daqiqa, kamida 250 so‘z)' },
        },
      ],
    },

    // ───────── 6. Speaking ─────────
    {
      id: 'i-speaking', title: '6. Speaking', tag: '11–14 daqiqa',
      desc: 'Fluency, lug‘at, grammatika va talaffuz — har biri 25%.',
      lessons: [
        {
          id: 'i-s1', title: 'Part 1: javobni kengaytirish', level: 'Band 6+', minutes: 12,
          goal: 'Qisqa savollarga 2–4 gapdan iborat tabiiy javob berish.',
          sections: [
            { h: 'A.R.E. formulasi', table: [['', 'Nima?', 'Misol: “Do you like cooking?”'], ['Answer', 'To‘g‘ridan-to‘g‘ri javob', 'Yes, I’m quite keen on it, actually.'], ['Reason', 'Sabab', 'I find it relaxing after a long day at school.'], ['Example/Extra', 'Misol yoki tafsilot', 'My speciality is plov — my grandmother taught me her recipe.']] },
            { h: 'Tabiiy boshlanishlar', ex: [['To be honest, …', ''], ['Well, it depends. On weekdays…, but at weekends…', ''], ['I used to …, but these days I …', ''], ['Not really, I’m afraid. I’d rather …', '']] },
            { h: 'Qilmang', tone: 'tip', list: ['Savolni takrorlamang (“Do I like cooking? Yes, I like cooking.”).', 'Bir so‘zli javob bermang.', 'Yodlangan uzun matnni aytmang — imtihonchi to‘xtatadi.'] },
          ],
          practice: [
            mc('Which is the best Part 1 answer to “Do you enjoy reading?”', ['Yes.', 'Do I enjoy reading? Yes, I enjoy reading.', 'Yes, quite a lot, actually. It helps me switch off, and at the moment I’m reading a detective novel.', 'Reading is an activity which many people in the world enjoy for many reasons since ancient times…'], 2, 'Javob + sabab + misol, tabiiy.'),
            tf('In Part 1 you should give very long, memorised answers.', 'FALSE', '2–4 gap yetarli.'),
          ],
          task: { type: 'speak', seconds: 30, prompt: 'Do you prefer spending time indoors or outdoors? Why?' },
        },
        {
          id: 'i-s2', title: 'Part 2: 2 daqiqalik nutq (cue card)', level: 'Band 6.5+', minutes: 15,
          goal: '1 daqiqada reja tuzib, 2 daqiqa to‘xtamasdan gapirish.',
          sections: [
            { h: '1 daqiqalik reja', list: ['Har bir band (point) uchun 2–3 kalit so‘z yozing — gap emas.', 'Vaqt chizig‘i: o‘tmish → hozir → his-tuyg‘u.', 'Oxirgi band (“explain why…”) eng uzun bo‘lsin — u yerda tahlil va his-tuyg‘u.'] },
            { h: 'Nutqni cho‘zish usullari', ex: [['What I remember most clearly is…', ''], ['To give you a bit of background, …', ''], ['The thing that really struck me was…', ''], ['Looking back, I realise that…', ''], ['I suppose the main reason is that…', '']] },
            { h: 'Namuna', modelLabel: 'Band 8 namuna (boshlanishi)', model: ['I’d like to talk about a teacher who had a huge influence on me — my chemistry teacher in Year 9, Mr Karimov. To give you a bit of background, I’d always found science quite intimidating, mainly because I couldn’t see how formulas related to real life.', 'What I remember most clearly is his very first lesson. Instead of opening the textbook, he brought in a bag of ordinary kitchen items and asked us to predict what would happen when we mixed them. Looking back, I realise that was the moment chemistry stopped being abstract for me…'] },
            { h: 'Agar so‘z topa olmasangiz', tone: 'tip', p: 'To‘xtamang — paraphrase qiling: “It’s a kind of… what’s the word… a tool you use to…”. Fluency uchun bu so‘zni bilmaslikdan yaxshiroq.' },
          ],
          task: { type: 'speak', seconds: 120, prompt: 'Describe a skill you would like to learn in the future.', points: ['what the skill is', 'why you want to learn it', 'how you would learn it', 'and explain how this skill would be useful to you.'] },
        },
        {
          id: 'i-s3', title: 'Part 3: mavhum muhokama', level: 'Band 7+', minutes: 15,
          goal: 'Umumlashtirish, taqqoslash, taxmin va asoslash bilan chuqur javob berish.',
          sections: [
            { h: 'Part 3 savol turlari va javob boshlanishi', table: [['Tur', 'Savol', 'Boshlanish'], ['Taqqoslash', 'How is X different now from in the past?', 'Compared with our grandparents’ generation, …'], ['Sabab', 'Why do people…?', 'I think there are a couple of reasons. The main one is…'], ['Kelajak', 'Will X change in the future?', 'It’s hard to say for certain, but I suspect…'], ['Baholash', 'Is X a good thing?', 'On the whole, yes, although it depends on…'], ['Hukumat/jamiyat', 'Who should be responsible for…?', 'I’d say it’s a shared responsibility…']] },
            { h: 'Hedging — nozik fikr', ex: [['It could be argued that…', ''], ['To a certain extent, …', ''], ['That’s not always the case, though.', ''], ['Generally speaking, …', '']] },
            { h: 'Band 8+', tone: 'tip', p: 'Javob ichida qarama-qarshi fikrni tan oling va keyin rad eting: “Some people might say…, but in my view…”. Bu murakkab grammatika va fikrni bir vaqtda ko‘rsatadi.' },
          ],
          practice: [
            mc('Best start for “Will people read fewer books in the future?”', ['Yes.', 'It’s hard to say for certain, but I suspect printed books will become less common, while e-books…', 'I don’t know about future.', 'Books are good.'], 1, 'Hedging + taxmin + davom.'),
            mc('Which phrase shows hedging?', ['Definitely always', 'To a certain extent', 'Absolutely never', 'Of course everyone'], 1, 'To a certain extent — qisman.'),
          ],
          task: { type: 'speak', seconds: 60, prompt: 'Do you think schools should teach practical skills, like cooking or managing money, rather than traditional subjects? Why or why not?' },
        },
        {
          id: 'i-s4', title: 'Talaffuz, intonatsiya va fluency', level: 'Band 7+', minutes: 12,
          goal: 'Pronunciation mezoni bo‘yicha Band 7+ talablarini bajarish.',
          sections: [
            { h: 'Pronunciation — aksent emas, tushunarlilik', list: ['Band 7+: “easy to understand throughout”; aksent ball pasaytirmaydi.', 'So‘z urg‘usi: phoTOgraphy, photoGRAphic, deVELop, ecoNOMic.', 'Gap urg‘usi: muhim so‘zlarni kuchliroq ayting — “I REALLY think it’s a GOOD idea”.', 'Chunking: gapni ma’noli bo‘laklarga bo‘ling, bo‘laklar orasida qisqa pauza.'] },
            { h: 'O‘zbek tilida so‘zlashuvchilar uchun tovushlar', table: [['Tovush', 'Misol', 'Maslahat'], ['/θ/ va /ð/', 'think, this', 'Til uchini tishlar orasiga qo‘ying — “s/z” yoki “t/d” emas'], ['/w/ va /v/', 'west / vest', '/w/ — lablar dumaloq, tishlar tegmaydi'], ['/æ/ va /e/', 'bad / bed', '/æ/ — og‘izni kengroq oching'], ['Unli qisqarish', 'about /əˈbaʊt/', 'Urg‘usiz unli — /ə/ (schwa)']] },
            { h: 'Fluency', tone: 'tip', p: '“Ee… mm…” o‘rniga “filler” iboralar: “Let me think…”, “That’s an interesting question…”. Kuniga 5 daqiqa o‘zingizni yozib oling va tinglang — eng tez natija beradigan mashq.' },
          ],
          practice: [
            mc('Which syllable is stressed in “photography”?', ['PHO-to-gra-phy', 'pho-TO-gra-phy', 'pho-to-GRA-phy', 'pho-to-gra-PHY'], 1, 'phoTOgraphy.'),
            tf('A strong regional accent always lowers your Pronunciation band.', 'FALSE', 'Tushunarlilik muhim, aksent emas.'),
            mc('The /θ/ sound is in…', ['tree', 'three', 'free', 'sea'], 1, 'three /θriː/.'),
            mc('Which is the best way to “buy time” in Speaking?', ['That’s an interesting question — let me think…', 'Ehh… umm… ehh…', 'I don’t know.', 'Staying silent for 10 seconds'], 0, 'Tabiiy “filler” ibora — fluency’ni buzmaydi.'),
            mc('Which syllable is stressed in “development”?', ['DE-vel-op-ment', 'de-VEL-op-ment', 'de-vel-OP-ment', 'de-vel-op-MENT'], 1, 'de-VEL-op-ment.'),
          ],
          vocab: [['think /θɪŋk/', 'o‘ylamoq'], ['although /ɔːlˈðəʊ/', 'garchi'], ['vehicle /ˈviːəkl/', 'transport vositasi'], ['comfortable /ˈkʌmftəbl/', 'qulay'], ['environment /ɪnˈvaɪrənmənt/', 'atrof-muhit'], ['development /dɪˈveləpmənt/', 'rivojlanish']],
        },
      ],
    },
  ],
}

// Mavzu lug'atini darslarga qo'shamiz (o'yinlar va "Lug'at" bloki uchun)
import { IELTS_VOCAB } from './ieltsVocab.js'
for (const m of IELTS_COURSE.modules) for (const l of m.lessons) {
  const add = IELTS_VOCAB[l.id]
  if (add) l.vocab = [...(l.vocab || []), ...add.filter(([en]) => !(l.vocab || []).some((v) => v[0] === en))]
}
