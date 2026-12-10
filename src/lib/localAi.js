// Oflayn baholovchi: AI (Claude) ulanmagan bo'lsa ishlaydi. Qoidalar asosida — taxminiy natija.
// Supabase + ANTHROPIC_API_KEY sozlansa, haqiqiy baho supabase/functions/ai-review dan keladi.

const LINKERS = ['however', 'moreover', 'furthermore', 'in addition', 'therefore', 'for example', 'for instance', 'on the other hand', 'in conclusion', 'firstly', 'secondly', 'finally', 'although', 'because', 'while', 'whereas', 'as a result', 'in my opinion', 'to sum up', 'consequently']
const ERRORS = [
  [/\bchilds\b/gi, 'childs', 'children', 'Ko‘plik shakli noto‘g‘ri: child → children.'],
  [/\bpeoples\b/gi, 'peoples', 'people', '“people” o‘zi ko‘plik.'],
  [/\bmore better\b/gi, 'more better', 'better', 'Qiyosiy darajada “more” ortiqcha.'],
  [/\bmore easier\b/gi, 'more easier', 'easier', 'Qiyosiy darajada “more” ortiqcha.'],
  [/\bi\b(?=[\s,.'’])/g, 'i', 'I', '“I” doim katta harf bilan.'],
  [/\ba (?=[aeiou]\w)/gi, 'a + unli', 'an', 'Unli tovushdan oldin “an”.'],
  [/\bdon't has\b|\bdoesn't has\b/gi, 'doesn’t has', 'doesn’t have', 'does/doesn’t dan keyin fe’lning asosiy shakli.'],
  [/\bhe have\b|\bshe have\b|\bit have\b/gi, 'he/she have', 'has', 'He/she/it bilan “has”.'],
  [/\binformations\b/gi, 'informations', 'information', '“information” sanalmaydi.'],
  [/\badvices\b/gi, 'advices', 'advice', '“advice” sanalmaydi.'],
]
const BASIC = ['good', 'bad', 'very', 'thing', 'things', 'big', 'nice', 'a lot']

export function reviewWriting(text, minWords = 250) {
  const words = text.trim() ? text.trim().split(/\s+/) : []
  const n = words.length
  const lower = text.toLowerCase()
  const paragraphs = text.split(/\n\s*\n/).filter((p) => p.trim()).length
  const linkers = LINKERS.filter((l) => lower.includes(l))
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 2)
  const avgLen = sentences.length ? n / sentences.length : 0
  const unique = new Set(words.map((x) => x.toLowerCase().replace(/[^a-z']/g, ''))).size
  const ttr = n ? unique / n : 0
  const mistakes = []
  for (const [re, bad, good, why] of ERRORS) { const m = text.match(re); if (m) mistakes.push({ bad: m[0], good, why }) }
  const overused = BASIC.map((b) => ({ b, c: (lower.match(new RegExp('\\b' + b + '\\b', 'g')) || []).length })).filter((x) => x.c >= 3)

  const clamp = (v) => Math.max(3, Math.min(8.5, Math.round(v * 2) / 2))
  const tr = clamp(4 + Math.min(n / minWords, 1) * 2.5 + (lower.includes('opinion') || lower.includes('agree') ? 0.5 : 0) - (n < minWords * 0.6 ? 1 : 0))
  const cc = clamp(4 + Math.min(linkers.length, 6) * 0.4 + (paragraphs >= 4 ? 1 : paragraphs >= 3 ? 0.5 : 0))
  const lr = clamp(4 + ttr * 5 - overused.length * 0.5)
  const gra = clamp(6.5 - mistakes.length * 0.5 + (avgLen > 14 ? 0.5 : 0) - (avgLen < 8 ? 0.5 : 0))
  let overall = Math.round(((tr + cc + lr + gra) / 4) * 2) / 2
  // Juda qisqa javob yuqori ball ololmaydi (IELTS: so'z soni yetmasa Task Response jazolanadi)
  if (n < minWords * 0.6) overall = Math.min(overall, 5)
  else if (n < minWords) overall = Math.min(overall, 6)

  const tips = []
  if (n < minWords) tips.push(`Kamida ${minWords} so‘z kerak — hozir ${n} ta.`)
  if (paragraphs < 4) tips.push('4 xatboshi: kirish, 2 ta asosiy fikr, xulosa.')
  if (linkers.length < 4) tips.push('Ko‘proq bog‘lovchi ishlating: However, Moreover, As a result…')
  overused.forEach((o) => tips.push(`“${o.b}” ${o.c} marta — sinonim toping (beneficial, significant, considerable).`))
  if (!lower.includes('in conclusion') && !lower.includes('to sum up')) tips.push('Xulosani aniq belgilang: “In conclusion, …”.')

  return {
    source: 'offline',
    overall,
    criteria: [
      { name: 'Task Response', score: tr },
      { name: 'Coherence & Cohesion', score: cc },
      { name: 'Lexical Resource', score: lr },
      { name: 'Grammatical Range & Accuracy', score: gra },
    ],
    mistakes, tips, stats: { words: n, paragraphs, linkers: linkers.length, sentences: sentences.length },
  }
}

// Nutqni baholash: Web Speech API transkriptini maqsad gap bilan so'zma-so'z solishtirish
const norm = (s) => s.toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(Boolean)
function lev(a, b) {
  const m = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) m[0][j] = j
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return m[a.length][b.length]
}
export function scoreSpeech(target, heard, confidence = 0.8, seconds = 0) {
  const t = norm(target), h = norm(heard)
  const words = target.split(/\s+/).map((raw) => {
    const w = norm(raw)[0] || ''
    let best = 0
    for (const x of h) { const sim = 1 - lev(w, x) / Math.max(w.length, x.length); if (sim > best) best = sim }
    return { raw, word: w, score: Math.round(best * 100), q: best >= 0.85 ? 'good' : best >= 0.6 ? 'fair' : 'bad' }
  })
  const pron = Math.round(words.reduce((s, x) => s + x.score, 0) / Math.max(words.length, 1) * (0.85 + 0.15 * confidence))
  const wps = seconds ? h.length / seconds : 2.3
  const fluency = Math.max(30, Math.min(100, Math.round(100 - Math.abs(wps - 2.5) * 22 - Math.max(0, t.length - h.length) * 4)))
  const completeness = Math.round(Math.min(1, h.length / Math.max(t.length, 1)) * 100)
  return { words, pronunciation: Math.min(100, pron), fluency, completeness }
}
