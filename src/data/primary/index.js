// 1–4-sinf o'quv dasturi: maktab o'quv rejasi (Super Minds 1–4 kurs xaritasi) bo'yicha unitlar,
// haftalik 7 × 45 daqiqalik dars ishlanmalari va interaktiv darslar uchun ma'lumot.
// Dars tuzilishi mashhur boshlang'ich ta'lim platformalari andozasida: PPP (Presentation–Practice–Production),
// TPR harakatli o'yinlar, LearnEnglish Kids uslubidagi qo'shiq/hikoya, Cambridge Pre A1 Starters uslubidagi tekshiruvlar.
import g1 from './g1.js'
import g2 from './g2.js'
import g3 from './g3.js'
import g4 from './g4.js'

const SHARED_WEEK = [
  ['Student’s Book', 'Mavzu so‘zlarini kiritish va oldingi bilimni faollashtirish'],
  ['Student’s Book', 'Grammatika (til fokus), boshqariladigan mashq, juftlikda gapirish'],
  ['Student’s Book', 'Hikoya, fonika/talaffuz, o‘qish yoki tinglash'],
  ['Workbook', 'Lug‘at, grammatika, o‘qish yoki yozish bo‘yicha yozma mashq'],
  ['Qo‘shimcha tinglash', 'Qo‘shiq, qisqa hikoya, dialog yoki darajaga mos audio'],
  ['Qo‘shimcha o‘qish', 'Graded reader, qisqa hikoya yoki ilmiy-ommabop matn + savollar'],
  ['Takrorlash va qo‘llash', 'O‘yinlar, rolli o‘yin, loyiha, yozish yoki norasmiy baholash'],
]
const G1_WEEK = [
  ['Student’s Book', 'Unit so‘zlarini rasmlar, real buyumlar, qo‘shiq yoki chant bilan kiritish'],
  ['Student’s Book', 'Til fokus, boshqariladigan gapirish, hikoya yoki fonika'],
  ['Student’s Book', 'Tinglash/o‘qish, loyiha yoki fanlararo mashg‘ulot'],
  ['Workbook', 'Boshqariladigan yozma mashq, harf yurgizish/ko‘chirish, moslashtirish, takror'],
  ['Qo‘shimcha tinglash', 'Qisqa qo‘shiq, hikoya yoki rasmli tinglash topshirig‘i'],
  ['Qo‘shimcha o‘qish', 'Rasmli kitob, fonika kitobchasi yoki qisqa hikoya + og‘zaki savollar'],
  ['Gapirish va takror', 'O‘yinlar, rolli o‘yin, loyiha taqdimoti, portfolio yoki norasmiy tekshiruv'],
]

export const ASSESSMENT = [
  ['Har hafta', 'Buyruqlarga munosabat, faollik, so‘zlarni eslash, gapirishga tayyorlik va o‘qish ravonligini kuzatish.'],
  ['Har unit oxirida', 'Rasm–so‘z tekshiruvi, qisqa tinglash topshirig‘i va unit tili bilan og‘zaki savol (platformadagi “Unit testi”).'],
  ['Takrorlash haftalari', 'Oxirgi ikki unit bo‘yicha aralash ko‘nikmalar: moslashtirish, rasm tasviri, fonika, tinglash/o‘qish.'],
  ['Portfolio', 'Tanlangan Workbook sahifalari, rasmlar/loyihalar, yozma ishlar va o‘qituvchi izohlari.'],
  ['Yil yakuni', 'Stresssiz yakka yoki juftlik topshiriqlari: tinglash, gapirish, o‘qish va yozish.'],
]

export const RESOURCES = [
  ['British Council · LearnEnglish Kids', 'Qo‘shiqlar, qisqa hikoyalar, tinglash mashqlari va chop etiladigan materiallar.', 'https://learnenglishkids.britishcouncil.org/'],
  ['Oxford Owl · Free eBook Library', '3–11 yosh uchun bepul elektron kitoblar va fonika kitobchalari (ro‘yxatdan o‘tish talab qilinishi mumkin).', 'https://home.oxfordowl.co.uk/reading/free-ebooks/'],
  ['Cambridge English · Pre A1 Starters / A1 Movers', 'Rasmli tinglash va o‘qish tayyorgarlik mashqlari — vaqti-vaqti bilan takror uchun.', 'https://www.cambridgeenglish.org/learning-english/activities-for-learners/'],
]

const byId = {}
function prep(G) {
  G.week = G.grade === 1 ? G1_WEEK : SHARED_WEEK
  G.units.forEach((u) => {
    u.grade = G.grade
    byId[u.id] = u
    if (!u.review) u.words = u.words.map(([en, uz, pic]) => ({ en, uz, pic }))
  })
  G.units.filter((u) => u.review).forEach((r) => {
    const src = r.covers.map((id) => byId[id]).filter((x) => x && !x.review)
    r.sources = src
    r.words = src.flatMap((s) => s.words)
    r.grammar = src.flatMap((s) => s.grammar.slice(0, 1).map((g) => ({ ...g, from: s.title })))
  })
  return G
}
export const PRIMARY = { 1: prep(g1), 2: prep(g2), 3: prep(g3), 4: prep(g4) }
export const primaryUnit = (id) => byId[id] || null
// Hikoya qahramonlari ovozi: ayol/erkak diktor
export const speakerGender = (name) => (/^(Lola|Mum|Teacher|Woman|Seller|Guide|Coach)$/.test(name) ? 'F' : 'M')

// Eski KIDS_UNITS bilan mos ro'yxat (Learn, Words, Duel, TTS katalogi uchun) — faqat mazmunli unitlar
export const KIDS_UNITS = Object.values(PRIMARY).flatMap((G) => G.units.filter((u) => !u.review).map((u) => ({
  id: u.id, grade: G.grade, title: u.title, color: u.color, emoji: u.emoji,
  phrase: u.grammar[0].ex[0], words: u.words,
})))

// ─────────────────────────── Dars ishlanmalari generatori ───────────────────────────
// Har bir hafta uchun 7 dars. Har dars: maqsad, jihozlar, bosqichlar (daqiqa), farqlash, baholash, uy vazifasi.
const st = (min, name, steps) => ({ min, name, steps })
const list = (a, n = 99) => a.slice(0, n).map((w) => w.en).join(', ')
const half = (a, part, of) => { const k = Math.ceil(a.length / of); return a.slice(part * k, part * k + k) }

function weekFocus(u, w) {
  const W = u.weeks.length
  const g = u.grammar
  if (W === 1) return { words: u.words, newWords: true, gram: g[0], gram2: g[1], story: true, project: true, test: true }
  if (W === 2) return w === 0
    ? { words: u.words, newWords: true, gram: g[0], story: false, project: false }
    : { words: u.words, newWords: false, gram: g[1] || g[0], story: true, project: true, test: true }
  return [
    { words: half(u.words, 0, 2), newWords: true, gram: g[0], story: false },
    { words: half(u.words, 1, 2), newWords: true, gram: g[1] || g[0], story: true },
    { words: u.words, newWords: false, gram: g[g.length - 1], consolidate: true, story: true, project: true, test: true },
  ][w]
}

function unitWeek(G, u, w) {
  const F = weekFocus(u, w)
  const kid = G.grade <= 2
  const sw = list(F.words)
  const ex = F.gram.ex
  const story = u.story
  const warm = kid ? 'Salomlashish qo‘shig‘i va “Simon says” (Stand up / Touch your nose) bilan isinish' : 'Salomlashish, sana va ob-havo; oldingi dars so‘zlari bo‘yicha tezkor savol-javob'
  const L = []

  // 1 — So'zlar
  L.push({
    title: F.newWords ? `Yangi so‘zlar: ${u.title}` : `So‘zlarni mustahkamlash: ${u.title}`,
    aims: [`${F.words.length} ta so‘zni tanib aytadi: ${sw}.`, F.newWords ? 'So‘zlarni rasm bilan moslashtiradi va to‘g‘ri talaffuz qiladi.' : 'So‘zlarni gap ichida ishlatadi.'],
    materials: ['Flashcard-rasmlar (yoki platformadagi so‘z kartochkalari)', 'Doska, magnit', 'Platforma: “So‘zlar” darsi'],
    stages: [
      st(5, 'Isinish (Warm-up)', [warm, `Mavzuni ochish: ${u.emoji} rasmini ko‘rsatib “What can you see?” deb so‘rash.`]),
      st(12, 'Taqdimot (Presentation)', [`Har bir so‘zni rasm bilan ko‘rsatish → o‘qituvchi aytadi → sinf xor bilan takrorlaydi (listen – point – repeat).`, 'So‘zlarni ovoz kuchi/tezligini o‘zgartirib takrorlash (whisper / shout / slow / fast).', `Platformada so‘zlarni bosib native talaffuzni eshittirish.`]),
      st(15, 'Mashq (Practice)', [kid ? '“What’s missing?” — doskadan bitta rasm yashiriladi, bolalar topadi.' : '“Kim’s game” — 30 soniya kartochkalarni ko‘rib, yashirilganini yozish.', '“Slap the board” — ikki jamoa: o‘qituvchi so‘zni aytadi, birinchi tekkan jamoa ochko oladi.', 'Smart-doskada “So‘zlar” darsi: rasmni top, eshitib tanla, juftini top.']),
      st(8, 'Qo‘llash (Production)', [kid ? `Juftlikda: biri rasmni ko‘rsatadi, ikkinchisi nomini aytadi.` : `Juftlikda: so‘zni ingliz tilida tushuntirib, sherigiga toptirish (It’s a… / You can…).`]),
      st(5, 'Yakun (Wrap-up)', ['Exit ticket: har bir o‘quvchi chiqishda 2 ta so‘z aytadi.', 'Chantni bir marta birga aytish.']),
    ],
    diff: ['Qo‘llab-quvvatlash: rasm + o‘zbekcha tarjima kartochkasi; javobni ko‘rsatish bilan berishga ruxsat.', 'Murakkablashtirish: har so‘z bilan gap tuzish yoki so‘zni harflab aytish.'],
    assess: 'Kuzatuv: talaffuz va rasm–so‘z moslashtirish (✓ / ~ / ✗ belgilari bilan jurnal).',
    hw: kid ? `Uyda 4 ta so‘zni rasmini chizib, ota-onaga aytib berish. Platformada “So‘zlar” darsini bajarish.` : `Platformada “So‘zlar” darsini bajarish; 6 ta so‘zni daftarga yozib, har biriga gap tuzish.`,
  })

  // 2 — Grammatika
  L.push({
    title: `Til fokus: ${F.gram.t}`,
    aims: [`“${F.gram.t}” andozasini tushunadi va ishlatadi.`, `Namuna: ${ex[0]}`],
    materials: ['Doskada andoza jadvali', 'Rasm kartochkalari', 'Platforma: “Gaplar” darsi'],
    stages: [
      st(5, 'Isinish', ['Oldingi dars so‘zlari bilan “Flash card race”.', `Chant: “${u.chant[0]}”`]),
      st(10, 'Taqdimot', [`Kontekst: o‘qituvchi rasm/buyum bilan vaziyat yaratadi va andozani aytadi: “${ex[0]}”.`, `Qoida (o‘zbekcha qisqa): ${F.gram.uz}`, 'Doskaga andozani rangli bo‘laklar bilan yozish (ega – fe’l – qolgan qism).']),
      st(15, 'Boshqariladigan mashq', ['Xor va yakka drill: o‘qituvchi rasm ko‘rsatadi → o‘quvchilar to‘liq gap aytadi.', `Misollar: ${ex.join(' · ')}`, 'Platformada “Gaplar” darsi: bo‘sh joyni to‘ldirish va so‘zlardan gap tuzish (smart-doska yoki planshet).']),
      st(10, 'Erkin(roq) qo‘llash', [kid ? 'Juftlikda rasm kartochkalari bilan savol–javob (Information gap).' : 'Juftlikda so‘rovnoma: 3 ta sinfdoshdan so‘rab, javoblarni jadvalga yozish.', 'Ikki-uch juftlik sinf oldida namoyish etadi.']),
      st(5, 'Yakun', ['Bitta xato gapni birga tuzatish (error correction).', 'O‘zini baholash: 👍 / 👌 / 👎.']),
    ],
    diff: ['Qo‘llab-quvvatlash: gap andozasi yozilgan kartochka (sentence frame).', 'Murakkablashtirish: inkor va savol shaklini ham tuzish.'],
    assess: 'Drill va juftlik ishida andozani to‘g‘ri ishlatishni kuzatish.',
    hw: `Platformada “Gaplar” darsini bajarish. ${kid ? 'Andoza bilan 2 ta gapni ko‘chirib yozish.' : 'Andoza bilan o‘zi haqida 4 ta gap yozish.'}`,
  })

  // 3 — Hikoya / fonika / tinglash
  L.push(F.story ? {
    title: `Hikoya: “${story.title}” + fonika ${u.phonics.sound}`,
    aims: ['Hikoyani tinglab asosiy mazmunni tushunadi.', `${u.phonics.sound} tovushini so‘zlarda ajratadi: ${u.phonics.words.join(', ')}.`],
    materials: ['Hikoya matni (platformada ovozli)', 'Fonika kartochkalari', 'Platforma: “Hikoya” darsi'],
    stages: [
      st(5, 'Tinglashdan oldin', ['Sarlavha va rasmga qarab bashorat qilish: “What happens in the story?”', 'Kalit so‘zlarni oldindan ko‘rsatish.']),
      st(15, 'Tinglash va o‘qish', ['1-tinglash: umumiy mazmun — bashorat to‘g‘ri chiqdimi?', '2-tinglash: matnni kuzatib o‘qish (read-along), qahramonlar replikalarini ko‘rsatish.', `Savollar: ${story.q.map((q) => q[0]).join(' / ')}`]),
      st(10, 'Hikoyadan keyin', ['Rolli o‘qish: guruhlar qahramonlar rolini o‘ynaydi.', kid ? 'Hikoya rasmlarini to‘g‘ri tartibga qo‘yish.' : 'Hikoyani 3 gapda qayta aytish (First… Then… In the end…).', 'Qadriyat: hikoyadagi do‘stlik/yordam haqida qisqa suhbat (o‘zbek tilida).']),
      st(10, 'Fonika', [`Tovush ${u.phonics.sound}: o‘qituvchi aytadi, bolalar so‘zlarda eshitsa qo‘l ko‘taradi.`, `So‘zlar: ${u.phonics.words.join(', ')} — xor va yakka.`, 'Tovushli tez aytish (tongue twister) mashqi.']),
      st(5, 'Yakun', ['Hikoyaning eng yoqqan qismini aytish.', 'Platformada “Hikoya” darsini uyga vazifa sifatida belgilash.']),
    ],
    diff: ['Qo‘llab-quvvatlash: rasmli hikoya kartochkalari, matnni 2 marta tinglash.', 'Murakkablashtirish: hikoyaning boshqa yakunini o‘ylab topish.'],
    assess: 'Hikoya savollariga javoblar va rolli o‘qish ravonligi.',
    hw: 'Platformada “Hikoya” darsini bajarish va hikoyani uyda ovoz chiqarib o‘qib berish.',
  } : {
    title: `Tinglash va chant + fonika ${u.phonics.sound}`,
    aims: ['Chantni ritm bilan aytadi va tinglab kerakli so‘zni topadi.', `${u.phonics.sound} tovushini taniydi.`],
    materials: ['Chant matni (platformada ovozli)', 'Fonika kartochkalari'],
    stages: [
      st(5, 'Isinish', ['So‘z kartochkalari bilan “Show me…” o‘yini.']),
      st(15, 'Chant', ['1-tinglash: bolalar eshitgan so‘z kartochkasini ko‘taradi.', '2-tinglash: qator-qator takrorlash, qarsak bilan ritm.', `Chant: ${u.chant.join(' / ')}`, 'Harakatlar qo‘shib ijro etish (TPR).']),
      st(10, 'Tinglash topshirig‘i', ['“Listen and point / tick” — o‘qituvchi yoki platforma gaplarni o‘qiydi, o‘quvchilar rasmni belgilaydi.', 'Platformada “So‘zlar” darsidagi tinglash savollari.']),
      st(10, 'Fonika', [`Tovush ${u.phonics.sound}: ${u.phonics.words.join(', ')}.`, '“Sound hunt” — sinfdan shu tovushli narsalarni topish.']),
      st(5, 'Yakun', ['Chantni guruhlarda musobaqa sifatida ijro etish.']),
    ],
    diff: ['Qo‘llab-quvvatlash: chant matni rasm bilan.', 'Murakkablashtirish: chantga yangi qator yozish.'],
    assess: 'Tinglash topshirig‘i natijasi (masalan, 5 tadan nechta).',
    hw: 'Chantni oilaga aytib berish; platformada so‘zlarni eshitib takrorlash.',
  })

  // 4 — Workbook
  L.push({
    title: 'Workbook: yozma mashq',
    aims: [kid ? 'So‘zlarni harflab yurgizadi va ko‘chirib yozadi.' : 'Unit so‘zlari va grammatikasini yozma mashqlarda qo‘llaydi.', 'Moslashtirish va bo‘sh joyni to‘ldirish topshiriqlarini mustaqil bajaradi.'],
    materials: ['Workbook (joriy unit sahifalari)', 'Rangli qalamlar', 'Platforma: unit testi (planshet/kompyuter)'],
    stages: [
      st(5, 'Isinish', ['Doskada “Hangman” — unit so‘zlari bilan.']),
      st(10, 'Namuna', ['Workbook topshirig‘ini birga bajarib ko‘rsatish (I do – we do – you do).']),
      st(20, 'Mustaqil ish', [kid ? `So‘zlarni yurgizish va ko‘chirish: ${list(F.words, 4)}.` : `Gaplarni to‘ldirish: ${u.quiz.slice(0, 2).map((q) => q[0]).join(' / ')}`, 'Rasm va so‘zni chiziq bilan moslashtirish.', kid ? 'Rasmni bo‘yash va tagiga so‘zni yozish.' : `So‘zlardan gap tuzish: “${u.order[0]}”.`]),
      st(7, 'Tekshirish', ['Juftlikda daftarlarni almashtirib tekshirish (peer-check), so‘ng doskada to‘g‘ri javoblar.']),
      st(3, 'Yakun', ['Eng qiyin bo‘lgan topshiriqni aniqlash va keyingi darsga eslatma.']),
    ],
    diff: ['Qo‘llab-quvvatlash: nuqtali harflar, so‘zlar banki.', 'Murakkablashtirish: qo‘shimcha gap yozish yoki rasmni tasvirlash.'],
    assess: 'Workbook sahifalarini tekshirish (portfolio uchun bittasini saqlash).',
    hw: kid ? 'Workbookdagi tugallanmagan topshiriq.' : (u.writing ? `Yozma ish: ${u.writing}` : 'Workbookdagi tugallanmagan topshiriq.'),
  })

  // 5 — Qo'shimcha tinglash
  L.push({
    title: 'Qo‘shimcha tinglash',
    aims: ['Mavzuga oid qisqa audio/qo‘shiqni tinglab, kerakli ma’lumotni topadi.', 'Tinglaganini rasm, harakat yoki qisqa javob bilan ko‘rsatadi.'],
    materials: ['LearnEnglish Kids: mavzuga mos qo‘shiq yoki hikoya', 'Platforma: hikoya/dialog audiosi', 'Rasm kartochkalari'],
    stages: [
      st(5, 'Tinglashdan oldin', ['3–4 ta kalit so‘zni oldindan ko‘rsatish.', 'Topshiriqni tushuntirish: nimani eshitish kerak?']),
      st(15, 'Tinglash (2 marta)', ['1-tinglash: umumiy mazmun — “Who / Where / What?”', '2-tinglash: rasmlarni tartiblash / “Listen and tick” / to‘g‘ri-noto‘g‘ri.']),
      st(12, 'Tinglashdan keyin', [kid ? 'Eshitgan narsani chizish yoki harakat bilan ko‘rsatish.' : 'Asosiy fikrni 2–3 gapda qayta aytish.', 'Qo‘shiqni birga kuylash (karaoke).']),
      st(10, 'Starters/Movers uslubidagi mashq', [`Platformada ${u.title} unit testining tinglash savollari.`]),
      st(3, 'Yakun', ['Bugun eshitgan bitta yangi so‘z yoki iborani aytish.']),
    ],
    diff: ['Qo‘llab-quvvatlash: audioni 3 marta, rasm bilan.', 'Murakkablashtirish: audiodan qo‘shimcha tafsilot topish.'],
    assess: 'Tinglash topshirig‘i ballari.',
    hw: 'Uyda LearnEnglish Kids saytidan mavzuga mos 1 ta qo‘shiqni tinglash.',
  })

  // 6 — Qo'shimcha o'qish
  L.push({
    title: 'Qo‘shimcha o‘qish',
    aims: [kid ? 'Rasmli kitobni o‘qituvchi bilan birga o‘qiydi va “Who / What / Where?” savollariga javob beradi.' : 'Qisqa matnni o‘qib, umumiy mazmun va tafsilotni topadi.', 'Matndan unit so‘zlarini topadi.'],
    materials: ['Oxford Owl bepul e-kitobi (mavzuga mos)', `Platformadagi hikoya: “${story.title}”`],
    stages: [
      st(5, 'O‘qishdan oldin', ['Picture walk — rasmlarni ko‘rib bashorat qilish.', 'Kalit so‘zlar.']),
      st(20, 'O‘qish', [kid ? 'O‘qituvchi o‘qiydi, bolalar so‘zlarni barmoq bilan kuzatadi; so‘ng birga takrorlab o‘qish.' : 'Juftlikda yoki ichida o‘qish; so‘ng savollarga javob.', 'Matndan unit so‘zlarini topib tagiga chizish (vocabulary noticing).']),
      st(12, 'O‘qishdan keyin', [kid ? 'Og‘zaki savollar: Who? What? Where?' : 'Qisqa yozma javob yoki matn bo‘yicha 3 ta savol tuzish.', 'Eng yoqqan sahifani chizish/tasvirlash.']),
      st(8, 'Ovoz chiqarib o‘qish', ['Ixtiyoriy o‘quvchilar 1–2 gapdan o‘qiydi; o‘qituvchi ravonlikni kuzatadi.']),
    ],
    diff: ['Qo‘llab-quvvatlash: qisqaroq matn, rasm bilan.', 'Murakkablashtirish: hikoya davomini yozish.'],
    assess: 'O‘qish ravonligi va tushunish savollari (jurnal).',
    hw: 'Kitobni uyda ota-onaga o‘qib berish (o‘qish kundaligiga belgi).',
  })

  // 7 — Takror va qo'llash
  L.push({
    title: F.test ? 'Takror, loyiha va unit testi' : 'Takror va qo‘llash: o‘yinlar, rolli o‘yin',
    aims: ['Hafta davomida o‘rganilgan til bilan erkin muloqot qiladi.', F.project ? 'Loyihani taqdim etadi.' : 'O‘yinlar orqali so‘z va andozalarni mustahkamlaydi.'],
    materials: ['Rasm kartochkalari, zar (dice), taymer', F.project ? 'Loyiha uchun qog‘oz, rangli qalam, yelim' : 'O‘yin kartochkalari', F.test ? 'Platforma: Unit testi' : 'Platforma: darslar'],
    stages: [
      st(5, 'Isinish', ['Chant yoki qo‘shiq.', '“Back to the board” — so‘zni tushuntirib toptirish.']),
      st(15, F.project ? 'Loyiha' : 'O‘yinlar', F.project ? [u.project, 'Guruhlarda ishlash: rollar — rassom, yozuvchi, taqdimotchi.'] : ['“Board race” va “Noughts and crosses” — unit so‘zlari bilan.', `Rolli o‘yin: ${ex[0]}`]),
      st(15, F.project ? 'Taqdimot' : 'Rolli o‘yin', F.project ? ['Har guruh 1–2 daqiqa taqdim etadi; boshqalar 1 ta savol beradi.'] : [`Juftlikda dialog: unit andozasi bilan (${F.gram.t}).`, '2–3 juftlik sinf oldida chiqadi.']),
      st(F.test ? 7 : 7, F.test ? 'Unit testi' : 'Norasmiy tekshiruv', F.test ? ['Platformada unit testi (so‘z, grammatika, hikoya) — planshet yoki smart-doskada.'] : ['3 ta savol bilan tezkor og‘zaki tekshiruv.']),
      st(3, 'Yakun', ['“Can do” o‘zini baholash: I can … ✓', 'Portfolio uchun ish tanlash.']),
    ],
    diff: ['Qo‘llab-quvvatlash: tayyor andoza va rasm kartochkalari.', 'Murakkablashtirish: taqdimotni kengaytirish, sinfdoshlarga savol berish.'],
    assess: F.test ? 'Unit testi natijasi + loyiha (mazmun, til, taqdimot — 3 ballik shkala).' : 'O‘yin va rolli o‘yindagi kuzatuv.',
    hw: F.test ? 'Platformada xatolar ustida ishlash (So‘z takrori bo‘limi).' : 'Platformada haftaning darslarini takrorlash.',
  })

  return L.map((x, k) => ({ ...x, n: k + 1, slot: G.week[k] }))
}

function reviewWeek(G, r, w) {
  const src = r.sources
  const names = src.map((s) => s.title).join(', ')
  const L = [
    { title: 'So‘zlar takrori: o‘yinlar', aims: [`${names} unitlari so‘zlarini eslaydi.`], materials: ['Barcha unitlar flashcardlari', 'Platforma: takror testi'], stages: [st(5, 'Isinish', ['Sevimli chantlarni kuylash.']), st(15, 'O‘yinlar', ['“Pictionary” va “Slap the board” — aralash unit so‘zlari.', 'Kategoriyalarga ajratish (animals / food / places …).']), st(15, 'Juftlik ishi', ['So‘z bingo; rasm tasviri “Spot the difference”.']), st(7, 'Platforma', ['Takror testining so‘z qismi.']), st(3, 'Yakun', ['Har kim eng yaxshi eslagan 3 ta so‘z.'])], hw: 'Platformada So‘z takrori bo‘limi.' },
    { title: 'Grammatika takrori', aims: ['Unitlar andozalarini aralash vaziyatda ishlatadi.'], materials: ['Andoza kartochkalari', 'Platforma: takror testi'], stages: [st(5, 'Isinish', ['Tezkor savol-javob.']), st(15, 'Andozalar', r.grammar.map((g) => `${g.from}: ${g.t} — ${g.ex[0]}`)), st(15, 'Mashq', ['Andoza kartochkasini olib gap tuzish (Grammar auction).', 'Xato gaplarni topib tuzatish.']), st(7, 'Juftlik', ['Information gap mashqi.']), st(3, 'Yakun', ['O‘zini baholash.'])], hw: 'Gaplar bo‘yicha 5 ta mashq (Workbook review sahifasi).' },
    { title: 'Hikoyalarni qayta aytish', aims: ['O‘tgan hikoyalarni eslaydi va qayta aytadi.'], materials: ['Hikoyalar rasmlari'], stages: [st(5, 'Isinish', ['“Qaysi hikoyadan?” — replikani topish.']), st(20, 'Qayta aytish', src.filter((s) => s.story).map((s) => `“${s.story.title}” — guruhda rasmlar bo‘yicha qayta aytish.`)), st(15, 'Sahnalashtirish', ['Guruhlar bitta hikoyani sahnalashtiradi.']), st(5, 'Yakun', ['Eng yaxshi ijroni tanlash (ovoz berish).'])], hw: 'Sevimli hikoyani uyda qayta aytib berish.' },
    { title: 'Workbook review va yozma tekshiruv', aims: ['Yozma topshiriqlarni mustaqil bajaradi.'], materials: ['Workbook review sahifalari'], stages: [st(5, 'Isinish', ['Hangman.']), st(25, 'Yozma ish', ['Moslashtirish, bo‘sh joyni to‘ldirish, rasm ostiga yozish.', G.grade >= 3 ? 'Qisqa abzas: unit mavzularidan biri bo‘yicha 5–6 gap.' : 'Rasmga 2–3 gap yozish.']), st(10, 'Tekshirish', ['Birgalikda tekshirish va izoh.']), st(5, 'Yakun', ['Portfolio uchun ishni saqlash.'])], hw: 'Xatolar ustida ishlash.' },
    { title: 'Tinglash tekshiruvi (Starters/Movers uslubida)', aims: ['Tanish mavzudagi audioni tinglab topshiriqni bajaradi.'], materials: ['Platforma: takror testi (tinglash)', 'Rasmli varaqlar'], stages: [st(5, 'Tayyorgarlik', ['Topshiriq turini tushuntirish (Listen and tick / Listen and draw lines).']), st(20, 'Tinglash', ['2 marta tinglash, javoblarni belgilash.']), st(15, 'Tahlil', ['Javoblarni tekshirish va qiyin joylarni qayta eshitish.']), st(5, 'Yakun', ['Natijani o‘quvchi kartasiga yozish.'])], hw: 'Platformada hikoya audiolarini qayta tinglash.' },
    { title: 'O‘qish tekshiruvi', aims: ['Qisqa matnni o‘qib savollarga javob beradi.'], materials: ['Qisqa matn yoki graded reader', 'Platforma: hikoya darslari'], stages: [st(5, 'Tayyorgarlik', ['Kalit so‘zlar.']), st(20, 'O‘qish', ['Matnni o‘qib: Yes/No, ha/yo‘q, rasm bilan moslashtirish.']), st(15, 'Ovoz chiqarib o‘qish', ['Har o‘quvchidan 2–3 gap (ravonlik kuzatuvi).']), st(5, 'Yakun', ['O‘qish kundaligini to‘ldirish.'])], hw: 'Kitob o‘qish (o‘qish kundaligi).' },
    { title: r.final ? 'Yil yakuni: taqdimotlar va portfolio' : 'Gapirish tekshiruvi va portfolio', aims: ['Rasm bo‘yicha savollarga javob beradi va o‘zi haqida gapiradi.', r.final ? 'Yillik loyiha/portfolio taqdimoti.' : 'Portfolioni yangilaydi.'], materials: ['Rasm kartochkalari', 'Portfolio papkalari', 'Platforma: takror testi'], stages: [st(5, 'Isinish', ['Qo‘shiq.']), st(20, 'Gapirish', ['Yakka yoki juftlikda 2–3 daqiqalik suhbat: rasmni tasvirlash, 3–4 savol (Starters/Movers uslubida).', 'Qolganlar platformada takror testini bajaradi.']), st(15, r.final ? 'Taqdimotlar' : 'Portfolio', r.final ? ['Har o‘quvchi yil davomidagi eng yaxshi ishini taqdim etadi.'] : ['Portfolio sahifalarini tanlash va “I can…” varag‘ini to‘ldirish.']), st(5, 'Yakun', [r.final ? 'Sertifikatlar va maqtov.' : 'Keyingi unitga qisqa kirish.'])], hw: r.final ? 'Yozgi o‘qish ro‘yxati.' : 'Platformada keyingi unitning birinchi darsi.' },
  ]
  return L.map((x, k) => ({ diff: ['Qo‘llab-quvvatlash: rasm va andoza kartochkalari, qo‘shimcha vaqt.', 'Murakkablashtirish: qo‘shimcha savollar, kengaytirilgan javob.'], assess: 'Stresssiz kuzatuv va platforma natijalari (o‘qituvchi panelida).', ...x, n: k + 1, slot: G.week[k] }))
}

// Unitning barcha haftalari uchun dars ishlanmalari: [{ week, lessons: [7] }]
export function lessonPlans(grade, unitId) {
  const G = PRIMARY[grade]; const u = byId[unitId]
  if (!G || !u || u.grade !== grade) return []
  return u.weeks.map((week, w) => ({ week, lessons: u.review ? reviewWeek(G, u, w) : unitWeek(G, u, w) }))
}
