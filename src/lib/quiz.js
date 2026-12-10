import { KIDS_UNITS, BOOKS, GRAMMAR } from '../data/content.js'
import { shuffle } from '../components/ui.jsx'

export const wordKey = (w) => 'w:' + w.en.toLowerCase()

function pickOthers(pool, w, n = 3) { return shuffle(pool.filter((x) => x.en !== w.en)).slice(0, n) }

function mcqFromWord(w, pool, mode, topic) {
  const opts = shuffle([w, ...pickOthers(pool, w)])
  const answer = opts.findIndex((o) => o.en === w.en)
  if (mode === 'en-uz') return { kind: 'mcq', prompt: w.en, sub: 'Tarjimasini tanlang', say: w.en, options: opts.map((o) => ({ label: o.uz })), answer, key: wordKey(w), topic, explain: `${w.en} — ${w.uz}` }
  if (mode === 'uz-en') return { kind: 'mcq', prompt: w.uz, sub: 'Inglizchasini tanlang', options: opts.map((o) => ({ label: o.en })), answer, key: wordKey(w), topic, explain: `${w.uz} — ${w.en}` }
  if (mode === 'listen') return { kind: 'listen', prompt: 'Tinglang va tanlang', say: w.en, options: opts.map((o) => ({ label: o.en, pic: o.pic })), answer, key: wordKey(w), topic: 'Listening', explain: `Eshitilgan so‘z: ${w.en}` }
  if (mode === 'picture') return { kind: 'picture', prompt: w.pic, sub: 'Bu nima?', options: opts.map((o) => ({ label: o.en })), answer, key: wordKey(w), say: w.en, topic: 'Vocabulary', explain: `${w.pic} — ${w.en}` }
}

export function kidsLessons(grade) { return KIDS_UNITS.filter((u) => !grade || u.grade === grade).map((u) => ({ id: u.id, title: u.title, color: u.color, words: u.words, phrase: u.phrase, grade: u.grade })) }
export function middleUnits(grade) { const b = BOOKS[grade] || BOOKS[7]; return b.units.map((u, i) => ({ id: `${grade}-${i + 1}`, n: i + 1, ...u, book: b.book })) }
export function examTopics() { return [...new Set(GRAMMAR.exam.map((q) => q.topic))].map((t) => ({ id: t.replace(/[^a-z]/gi, '').toLowerCase(), title: t, count: GRAMMAR.exam.filter((q) => q.topic === t).length })) }

// Ochiq darslar sahifasi uchun: sinfning barcha darslari bir xil ko'rinishda
export function gradeLessons(grade) {
  if (grade <= 4) return kidsLessons(grade).map((u, i) => ({ kind: 'kids', id: u.id, n: i + 1, title: u.title, color: u.color, phrase: u.phrase, words: u.words }))
  if (!BOOKS[grade]) return []
  return middleUnits(grade).map((u) => ({ kind: 'unit', id: u.id, n: u.n, title: u.title, topic: u.topic, words: u.words, book: u.book }))
}

export function allWordsFor(grade) {
  if (grade <= 4) return KIDS_UNITS.flatMap((u) => u.words.map((w) => ({ ...w, unit: u.title })))
  const g = BOOKS[grade] ? grade : 7
  return BOOKS[g].units.flatMap((u, i) => u.words.map((w) => ({ ...w, unit: `Unit ${i + 1} · ${u.title}` })))
}

export function buildLesson(kind, id, grade) {
  if (kind === 'kids') {
    const u = KIDS_UNITS.find((x) => x.id === id); if (!u) return null
    const ws = shuffle(u.words)
    const qs = [
      mcqFromWord(ws[0], u.words, 'picture'), mcqFromWord(ws[1], u.words, 'listen'),
      { kind: 'match', prompt: 'Juftini toping', pairs: shuffle(u.words).slice(0, 4), topic: 'Vocabulary' },
      mcqFromWord(ws[2], u.words, 'picture'), mcqFromWord(ws[3], u.words, 'listen'),
    ]
    return { title: u.title, ref: 'kids-' + id, topic: 'Vocabulary', questions: qs, words: u.words }
  }
  if (kind === 'unit') {
    const [g, n] = id.split('-').map(Number); const u = BOOKS[g]?.units[n - 1]; if (!u) return null
    const ws = shuffle(u.words)
    const bank = g >= 8 ? GRAMMAR.exam : GRAMMAR.middle
    const gram = shuffle(bank.filter((q) => q.topic === u.topic)).concat(shuffle(bank.filter((q) => q.topic !== u.topic))).slice(0, 2)
    const qs = [
      mcqFromWord(ws[0], u.words, 'en-uz', 'Vocabulary'), mcqFromWord(ws[1], u.words, 'listen'), mcqFromWord(ws[2], u.words, 'uz-en', 'Vocabulary'),
      { kind: 'spell', prompt: ws[3].uz, sub: 'Inglizcha yozing', answerText: ws[3].en, say: ws[3].en, key: wordKey(ws[3]), topic: 'Vocabulary', explain: `${ws[3].uz} — ${ws[3].en}` },
      ...gram.map((q) => ({ kind: 'mcq', prompt: q.prompt, sub: 'Bo‘sh joyni to‘ldiring', options: q.options.map((o) => ({ label: o })), answer: q.answer, topic: q.topic, explain: q.explain })),
      mcqFromWord(ws[4] || ws[0], u.words, 'en-uz', 'Vocabulary'),
    ]
    return { title: `Unit ${n} · ${u.title}`, ref: 'unit-' + id, topic: u.topic, questions: qs, words: u.words }
  }
  if (kind === 'grammar') {
    const t = examTopics().find((x) => x.id === id); if (!t) return null
    const own = GRAMMAR.exam.filter((q) => q.topic === t.title)
    const qs = shuffle([...own, ...shuffle(GRAMMAR.exam.filter((q) => q.topic !== t.title)).slice(0, Math.max(0, 6 - own.length))]).slice(0, 6)
      .map((q) => ({ kind: 'mcq', prompt: q.prompt, sub: q.topic, options: q.options.map((o) => ({ label: o })), answer: q.answer, topic: q.topic, explain: q.explain }))
    return { title: t.title, ref: 'gram-' + id, topic: t.title, questions: qs }
  }
  return null
}

// Duel savollari: 10 ta, lug'at + grammatika aralash
export function duelQuestions(grade) {
  const words = allWordsFor(grade)
  const vocab = shuffle(words).slice(0, 6).map((w, i) => mcqFromWord(w, words, i % 2 ? 'uz-en' : 'en-uz', 'Vocabulary'))
  const bank = grade >= 8 ? GRAMMAR.exam : GRAMMAR.middle
  const gram = shuffle(bank).slice(0, 4).map((q) => ({ kind: 'mcq', prompt: q.prompt, options: q.options.map((o) => ({ label: o })), answer: q.answer, topic: q.topic, explain: q.explain }))
  return shuffle([...vocab, ...gram])
}
