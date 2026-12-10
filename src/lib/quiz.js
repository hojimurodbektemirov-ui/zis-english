import { KIDS_UNITS, BOOKS, GRAMMAR } from '../data/content.js'
import { shuffle } from '../components/ui.jsx'
import { primaryUnit } from '../data/primary/index.js'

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

export function kidsLessons(grade) { return KIDS_UNITS.filter((u) => !grade || u.grade === grade).map((u) => ({ id: u.id, title: u.title, color: u.color, words: u.words, phrase: u.phrase, grade: u.grade, emoji: u.emoji })) }

// 1–4-sinf: har bir unitda 4 ta interaktiv qadam (Duolingo / LearnEnglish Kids andozasida)
export const KID_STEPS = [['kids', 'So‘zlar', '🖼️'], ['ksent', 'Gaplar', '🧩'], ['kstory', 'Hikoya', '📖'], ['ktest', 'Unit testi', '🏅']]
const KID_KINDS = ['kids', 'ksent', 'kstory', 'ktest', 'krev']

const mcqFromQuiz = ([prompt, options, answer, explain], topic) => {
  const opts = shuffle(options.map((label, k) => ({ label, ok: k === answer })))
  return { kind: 'mcq', prompt, sub: 'Bo‘sh joyni to‘ldiring', options: opts.map(({ label }) => ({ label })), answer: opts.findIndex((o) => o.ok), topic, explain, sayOk: prompt.replace('___', options[answer]) }
}
const orderQ = (sentence, topic) => {
  const words = sentence.split(' ')
  let tiles = shuffle(words); if (tiles.join(' ') === sentence && words.length > 1) tiles = [...words.slice(1), words[0]]
  return { kind: 'order', prompt: 'So‘zlardan gap tuzing', tiles, answerText: sentence, sayOk: sentence + '.', topic, explain: sentence + '.' }
}
const storyQ = (u, [prompt, options, answer], first) => {
  const opts = shuffle(options.map((label, k) => ({ label, ok: k === answer })))
  return { kind: 'mcq', prompt, sub: 'Hikoya bo‘yicha savol', passage: { title: u.story.title, lines: u.story.text, open: first }, options: opts.map(({ label }) => ({ label })), answer: opts.findIndex((o) => o.ok), topic: 'Reading', explain: `To‘g‘ri javob: ${options[answer]}` }
}
const phonicsQ = (u, pool) => {
  const right = u.phonics.words[0]
  const others = shuffle(pool.filter((x) => x.id !== u.id && x.phonics && !/—|rhymes|stress/.test(x.phonics.words[0])).flatMap((x) => x.phonics.words)).filter((w) => !u.phonics.words.includes(w)).slice(0, 2)
  if (others.length < 2 || /—/.test(right)) return null
  const opts = shuffle([right, ...others])
  return { kind: 'mcq', prompt: `Qaysi so‘zda ${u.phonics.sound} tovushi bor?`, sub: 'Fonika', sayOk: right, options: opts.map((label) => ({ label })), answer: opts.indexOf(right), topic: 'Phonics', explain: `${u.phonics.sound}: ${u.phonics.words.join(', ')}` }
}
function wordQs(u, n) {
  const ws = shuffle(u.words); const modes = ['picture', 'listen', 'en-uz', 'picture', 'listen', 'uz-en']
  return ws.slice(0, n).map((w, k) => mcqFromWord(w, u.words, modes[k % modes.length], 'Vocabulary'))
}

function buildKid(kind, id) {
  const u = primaryUnit(id); if (!u) return null
  const unitsOfGrade = KIDS_UNITS.filter((x) => x.grade === u.grade).map((x) => primaryUnit(x.id))
  const head = u.review ? u.title : `${u.n ? `Unit ${u.n}` : 'Welcome'} · ${u.title}`
  if (kind === 'kids') {
    const ws = shuffle(u.words)
    const qs = [mcqFromWord(ws[0], u.words, 'picture'), mcqFromWord(ws[1], u.words, 'listen'), { kind: 'match', prompt: 'Juftini toping', pairs: shuffle(u.words).slice(0, 4), topic: 'Vocabulary' }, mcqFromWord(ws[2], u.words, 'en-uz', 'Vocabulary'), mcqFromWord(ws[3], u.words, 'picture'), mcqFromWord(ws[4] || ws[0], u.words, 'listen')]
    return { title: `${head} — So‘zlar`, ref: 'kids-' + id, topic: 'Vocabulary', questions: qs, words: u.words, unit: u }
  }
  if (kind === 'ksent') {
    const qs = shuffle(u.quiz.map((q) => mcqFromQuiz(q, 'Grammar'))).concat(shuffle(u.order).slice(0, 2).map((x) => orderQ(x, 'Grammar')))
    return { title: `${head} — Gaplar`, ref: 'ksent-' + id, topic: 'Grammar', questions: qs, unit: u }
  }
  if (kind === 'kstory') {
    const qs = u.story.q.map((q, k) => storyQ(u, q, k === 0))
    const ph = phonicsQ(u, unitsOfGrade); if (ph) qs.push(ph)
    return { title: `${head} — Hikoya`, ref: 'kstory-' + id, topic: 'Reading', questions: qs, unit: u }
  }
  if (kind === 'ktest') {
    const qs = [...wordQs(u, 4), ...shuffle(u.quiz).slice(0, 3).map((q) => mcqFromQuiz(q, 'Grammar')), orderQ(shuffle(u.order)[0], 'Grammar'), ...u.story.q.slice(0, 2).map((q, k) => storyQ(u, q, k === 0))]
    return { title: `${head} — Unit testi`, ref: 'ktest-' + id, topic: 'Vocabulary', questions: qs, unit: u }
  }
  if (kind === 'krev') {
    const src = u.sources
    const qs = shuffle([
      ...shuffle(src).slice(0, 4).map((s, k) => wordQs(s, 4)[k % 4]),
      ...shuffle(src.flatMap((s) => s.quiz.map((q) => [s, q]))).slice(0, 3).map(([, q]) => mcqFromQuiz(q, 'Grammar')),
      orderQ(shuffle(src.flatMap((s) => s.order))[0], 'Grammar'),
      ...shuffle(src).slice(0, 2).map((s) => storyQ(s, s.story.q[0], true)),
    ])
    return { title: `${u.title} — takror testi`, ref: 'krev-' + id, topic: 'Vocabulary', questions: qs, unit: u }
  }
  return null
}
export function middleUnits(grade) { const b = BOOKS[grade] || BOOKS[7]; return b.units.map((u, i) => ({ id: `${grade}-${i + 1}`, n: i + 1, ...u, book: b.book })) }
export function examTopics() { return [...new Set(GRAMMAR.exam.map((q) => q.topic))].map((t) => ({ id: t.replace(/[^a-z]/gi, '').toLowerCase(), title: t, count: GRAMMAR.exam.filter((q) => q.topic === t).length })) }

// Ochiq darslar sahifasi uchun: sinfning barcha darslari bir xil ko'rinishda
export function gradeLessons(grade) {
  if (grade <= 4) return kidsLessons(grade).map((u, i) => ({ kind: 'kids', id: u.id, n: i + 1, title: u.title, color: u.color, phrase: u.phrase, words: u.words }))
  if (!BOOKS[grade]) return []
  return middleUnits(grade).map((u) => ({ kind: 'unit', id: u.id, n: u.n, title: u.title, topic: u.topic, words: u.words, book: u.book }))
}

export function allWordsFor(grade) {
  if (grade <= 4) return KIDS_UNITS.filter((u) => u.grade === (grade || 1)).flatMap((u) => u.words.map((w) => ({ ...w, unit: u.title })))
  const g = BOOKS[grade] ? grade : 7
  return BOOKS[g].units.flatMap((u, i) => u.words.map((w) => ({ ...w, unit: `Unit ${i + 1} · ${u.title}` })))
}

export function buildLesson(kind, id, grade) {
  if (KID_KINDS.includes(kind)) return buildKid(kind, id)
  if (kind === 'unit') {
    const [g, n] = id.split('-').map(Number); const u = BOOKS[g]?.units[n - 1]; if (!u) return null
    const ws = shuffle(u.words)
    const bank = g >= 8 ? GRAMMAR.exam : GRAMMAR.middle
    // Unit mavzusidagi grammatika birinchi, yetmasa — boshqa mavzulardan (jami 4 ta)
    const gram = shuffle(bank.filter((q) => q.topic === u.topic)).slice(0, 3).concat(shuffle(bank.filter((q) => q.topic !== u.topic))).slice(0, 4)
    const spell = (w) => ({ kind: 'spell', prompt: w.uz, sub: 'Inglizcha yozing', answerText: w.en, say: w.en, key: wordKey(w), topic: 'Vocabulary', explain: `${w.uz} — ${w.en}` })
    const gq = gram.map((q) => ({ kind: 'mcq', prompt: q.prompt, sub: 'Bo‘sh joyni to‘ldiring', options: q.options.map((o) => ({ label: o })), answer: q.answer, topic: q.topic, explain: q.explain }))
    const qs = [
      mcqFromWord(ws[0], u.words, 'en-uz', 'Vocabulary'), mcqFromWord(ws[1], u.words, 'listen'), mcqFromWord(ws[2], u.words, 'uz-en', 'Vocabulary'),
      spell(ws[3]), gq[0], gq[1],
      mcqFromWord(ws[4] || ws[0], u.words, 'en-uz', 'Vocabulary'), mcqFromWord(ws[5] || ws[1], u.words, 'listen'),
      gq[2], spell(ws[6] || ws[2]), gq[3], mcqFromWord(ws[7] || ws[3], u.words, 'uz-en', 'Vocabulary'),
    ].filter(Boolean)
    return { title: `Unit ${n} · ${u.title}`, ref: 'unit-' + id, topic: u.topic, questions: qs, words: u.words }
  }
  if (kind === 'grammar') {
    const t = examTopics().find((x) => x.id === id); if (!t) return null
    const own = GRAMMAR.exam.filter((q) => q.topic === t.title)
    const qs = shuffle([...own, ...shuffle(GRAMMAR.exam.filter((q) => q.topic !== t.title)).slice(0, Math.max(0, 8 - own.length))]).slice(0, 8)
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
