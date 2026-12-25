// Savol turi bo'yicha mashq: hamma Reading matnlaridan bitta turdagi savollar, har biri o'z matni bilan
import { READING_TEST } from '../data/ieltsTest1.js'
import { READING_TEST_2 } from '../data/ieltsTest2.js'
import { READING } from '../data/exams.js'
import { READING_EX } from '../data/practice/reading.js'

export const QTYPES = [
  { id: 'tfng', name: 'TRUE / FALSE / NOT GIVEN', emoji: '⚖️', what: 'Gap matndagi faktga mosmi, teskarimi yoki matnda umuman yo‘qmi.',
    tips: ['FALSE — matn aniq teskarisini aytadi; NOT GIVEN — matnda bu haqda ma’lumot yo‘q.', 'Kuchli so‘zlarga qarang: all, only, never, always, most. Bitta so‘z javobni o‘zgartiradi.', 'O‘z bilimingizga tayanmang — faqat matnda yozilganiga qarang.'] },
  { id: 'ynng', name: 'YES / NO / NOT GIVEN', emoji: '💬', what: 'Gap muallifning fikriga mosmi — fakt emas, fikr tekshiriladi.',
    tips: ['Muallif fikrini bildiradigan so‘zlarni qidiring: argue, believe, should, it is clear that.', 'NO — muallif aksini o‘ylaydi; NOT GIVEN — muallif bu haqda fikr bildirmagan.'] },
  { id: 'heading', name: 'Matching headings', emoji: '🏷️', what: 'Har paragrafga uning asosiy g‘oyasini beradigan sarlavhani tanlash.',
    tips: ['Paragrafning birinchi va oxirgi gapini o‘qing — asosiy g‘oya ko‘pincha shu yerda.', 'Paragrafdagi bitta so‘z sarlavhada ham bor bo‘lsa, bu tuzoq bo‘lishi mumkin: butun paragraf nima haqida?'] },
  { id: 'mcq', name: 'Multiple choice', emoji: '🔘', what: 'Bir nechta variantdan matnga mos bittasini tanlash.',
    tips: ['Avval savolni o‘qing, matndan kerakli joyni toping, keyin variantlarni solishtiring.', 'Matndagi so‘zni aynan takrorlagan variant ko‘pincha noto‘g‘ri — ma’nosi bir xil, so‘zi boshqa variantni qidiring.'] },
  { id: 'gap', name: 'Sentence completion', emoji: '✏️', what: 'Gapdagi bo‘sh joyni matndan olingan so‘z bilan to‘ldirish.',
    tips: ['Bo‘sh joyga qanday so‘z kerak — ot, son, fe’l? Shuni oldindan aniqlang.', 'So‘zni matndan aynan ko‘chiring va imloni tekshiring; so‘z soni chegarasiga rioya qiling.'] },
  { id: 'tf', name: 'TRUE / FALSE', emoji: '✅', what: 'Boshlang‘ich daraja: gap matnga to‘g‘rimi yoki noto‘g‘ri.',
    tips: ['Gapdagi har bir ma’lumotni matndagi bilan solishtiring: kim, qayerda, qachon.'] },
]

export const typeOf = (q) => (q.type === 'mcq' && /heading/i.test(q.text) ? 'heading' : q.type)

export const READING_POOL = [
  ...READING_TEST.map((p, i) => ({ id: 't1-' + (i + 1), source: 'IELTS Test 1', title: p.title, paragraphs: p.paragraphs, questions: p.questions })),
  ...READING_TEST_2.map((p, i) => ({ id: 't2-' + (i + 1), source: 'IELTS Test 2', title: p.title, paragraphs: p.paragraphs, questions: p.questions })),
  { id: 'ielts-sample', source: 'IELTS namuna', title: READING.title, paragraphs: READING.paragraphs, questions: READING.questions },
  ...READING_EX.map((p) => ({ id: p.id, source: 'Practice · ' + p.level, title: p.title, paragraphs: p.text.map((t) => [null, t]), questions: p.questions })),
]

// tanlangan turdagi savoli bor matnlar, faqat shu turdagi savollari bilan
export const passagesOf = (type, pool = READING_POOL) =>
  pool.map((p) => ({ ...p, questions: p.questions.filter((q) => typeOf(q) === type) })).filter((p) => p.questions.length)

export const typeCounts = (pool = READING_POOL) =>
  Object.fromEntries(QTYPES.map((t) => { const ps = passagesOf(t.id, pool); return [t.id, { passages: ps.length, questions: ps.reduce((s, p) => s + p.questions.length, 0) }] }))
