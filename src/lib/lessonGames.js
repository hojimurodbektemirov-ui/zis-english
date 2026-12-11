// Dars o'yinlari uchun sof mantiq (React'siz, testlanadi).
// Usullar: faol eslash (active recall), Leitner oraliq takrorlash (spaced repetition),
// gap tuzish (Duolingo), diktant, talaffuz (shadowing), tezkor raund (gamifikatsiya).

export const GAME_META = {
  cards: ['🃏', 'Kartochkalar', 'So‘zni eslang, keyin kartani aylantiring. Bilmaganlaringiz tezroq qaytadi.'],
  match: ['🧩', 'Juftini top', 'Inglizcha so‘zni tarjimasi bilan tez juftlang.'],
  builder: ['🧱', 'Gap tuzish', 'Aralashgan so‘zlardan to‘g‘ri gap tuzing.'],
  dictation: ['🎧', 'Diktant', 'Gapni tinglang va yozing.'],
  speak: ['🎙️', 'Talaffuz', 'Gapni ovoz chiqarib ayting — brauzer tekshiradi.'],
  blitz: ['⚡', 'Tezkor raund', '60 soniya: ketma-ket to‘g‘ri javob — ko‘proq ball (kombo).'],
}

const words = (s) => s.trim().split(/\s+/).filter(Boolean)
export const clean = (s) => s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9\s-]/g, ' ').replace(/\s+/g, ' ').trim()

// Darsdagi misollar, namuna javoblar, o'qish matni va audio yozuvidan o'yin uchun yaroqli inglizcha gaplar
const splitSentences = (t) => String(t).replace(/\s+/g, ' ').match(/[^.!?]+[.!?]+/g) || []
// Mashqdagi "___" li savollardan to'g'ri javob qo'yilgan tayyor gap (qoida shu gapda mustahkamlanadi)
const CONTRACTED = /\b(isnt|arent|dont|doesnt|didnt|wont|wouldnt|cant|couldnt|shouldnt|hasnt|havent|hadnt|wasnt|werent|im|ive|youre|theyre|m|re|s|ll)\b/
export function practiceSentences(lesson) {
  const out = []
  for (const q of lesson.practice || []) {
    if (!q.text || (q.text.match(/_{2,}/g) || []).length !== 1 || /→|Choose|Which|Transform|Rewrite|paraphrase/i.test(q.text)) continue
    const fill = q.type === 'mcq' ? q.options[q.answer] : q.type === 'gap' && !CONTRACTED.test(q.accept[0]) && !/\d/.test(q.accept[0]) ? q.accept[0] : null
    if (!fill || /[()]/.test(fill)) continue
    const t = q.text.replace(/\s*\([^)]*\)/g, '').replace(/_{2,}/, fill).replace(/^[“"]|[”"]$/g, '').replace(/\s+/g, ' ').trim()
    if (!/[“”"]/.test(t)) out.push(t.charAt(0).toUpperCase() + t.slice(1))
  }
  return out
}
export function lessonSentences(lesson) {
  const raw = []
  for (const s of lesson.sections || []) {
    for (const e of s.ex || []) raw.push(Array.isArray(e) ? e[0] : e)
    for (const m of s.model || []) raw.push(...splitSentences(m))
  }
  for (const [, para] of lesson.passage?.paragraphs || []) raw.push(...splitSentences(para))
  for (const [, line] of lesson.audio?.script || []) raw.push(...splitSentences(line))
  raw.push(...practiceSentences(lesson))
  const ok = raw
    .map((t) => String(t).trim())
    .filter((t) => /^[A-Z“"]/.test(t) && /[.!?]$/.test(t) && !/[→—/…_()=:;]|\.\.\./.test(t) && !/‘/.test(t))
    .filter((t) => { const n = words(t).length; return n >= 4 && n <= 12 })
    .filter((t) => !/[а-яё]/i.test(t) && !/\b(va|uchun|bilan|emas)\b/.test(t)) // o'zbekcha izohlar emas
  return [...new Set(ok)]
}

export function availableGames(lesson, { canListen = true, canSpeak = false } = {}) {
  const v = (lesson.vocab || []).length, s = lessonSentences(lesson).length, q = (lesson.practice || []).filter((x) => x.type === 'mcq' || x.type === 'tfng').length
  const g = []
  if (v >= 4) g.push('cards', 'match')
  if (s >= 2) g.push('builder')
  if (s >= 2 && canListen) g.push('dictation')
  if (s >= 2 && canSpeak) g.push('speak')
  if (q + v >= 3) g.push('blitz')
  return g
}

// ── Gap tuzish ──
export function tiles(sentence, rnd = Math.random) {
  const w = words(sentence)
  let t = [...w]
  for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [t[i], t[j]] = [t[j], t[i]] }
  if (t.join(' ') === w.join(' ') && w.length > 1) t = [...w.slice(1), w[0]]
  return t
}
export const builderCorrect = (picked, sentence) => clean(picked.join(' ')) === clean(sentence)

// ── Diktant / talaffuz: so'zma-so'z solishtirish ──
// Natija: { pct, marks:[{w, ok}] } — to'g'ri so'zlar tartib bo'yicha (LCS) sanaladi
export function compareWords(said, target) {
  const a = clean(said).split(' ').filter(Boolean), b = clean(target).split(' ').filter(Boolean)
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0))
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1])
  const okIdx = new Set(); let i = 0, j = 0
  while (i < a.length && j < b.length) { if (a[i] === b[j]) { okIdx.add(j); i++; j++ } else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++ }
  const marks = b.map((w, k) => ({ w, ok: okIdx.has(k) }))
  const pct = b.length ? Math.round((okIdx.size / b.length) * 100) - Math.max(0, a.length - b.length) * 5 : 0
  return { pct: Math.max(0, Math.min(100, pct)), marks }
}

// ── Tezkor raund: savollar va kombo ──
export function blitzPool(lesson) {
  const TF = ['TRUE', 'FALSE', 'NOT GIVEN']
  const out = (lesson.practice || []).flatMap((q) => q.type === 'mcq' ? [{ text: q.text, options: q.options, answer: q.answer }]
    : q.type === 'tfng' ? [{ text: q.text, options: TF, answer: TF.indexOf(q.answer) }] : [])
  const v = lesson.vocab || []
  if (v.length >= 4) for (const [en, uz] of v) {
    const others = v.filter((x) => x[0] !== en).map((x) => x[1])
    const opts = [uz, ...others.sort(() => Math.random() - 0.5).slice(0, 3)]
    const k = Math.floor(Math.random() * opts.length); [opts[0], opts[k]] = [opts[k], opts[0]]
    out.push({ text: `“${en}” — tarjimasi?`, options: opts, answer: k })
  }
  return out
}
export const comboPoints = (streak) => 10 * Math.min(4, 1 + Math.floor(streak / 3)) // har 3 ta ketma-ketda ×2, ×3, ×4
export const starsFor = (pct) => (pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0)

// ── Leitner oraliq takrorlash ──
// box 1..5 → keyingi takrorlash: 0, 1, 3, 7, 16 kundan keyin
export const BOX_DAYS = [0, 0, 1, 3, 7, 16]
const DAY = 86400000
export function leitner(card, ok, now = Date.now()) {
  const box = ok ? Math.min(5, (card?.box || 0) + 1) : 1
  return { box, due: now + BOX_DAYS[box] * DAY }
}
export const isDue = (card, now = Date.now()) => !card || card.due <= now
// Kartalar tartibi: muddati kelganlar (eng past qutidan) oldin, keyin yangilari
export function reviewOrder(items, deck, now = Date.now()) {
  return [...items].sort((x, y) => {
    const a = deck[x], b = deck[y]
    const da = isDue(a, now) ? 0 : 1, db = isDue(b, now) ? 0 : 1
    if (da !== db) return da - db
    return (a?.box || 0) - (b?.box || 0)
  })
}
