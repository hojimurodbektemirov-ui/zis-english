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

// ───────── IELTS Speaking Part 2 (cue card): oflayn baholovchi ─────────
// Kirish: brauzer transkripti (tinish belgilarsiz), gapirilgan soniyalar, karta, o'rtacha ishonch (0–1).
// Natija Writing bilan bir xil shaklda: overall, criteria[4], mistakes, tips + strengths, stats.
const S_LINKERS = ['because', 'so', 'however', 'although', 'for example', 'for instance', 'firstly', 'secondly', 'finally', 'on the other hand', 'what i like', 'the reason', 'as a result', 'in the end', 'actually', 'to be honest', 'which', 'while', 'when i', 'if i']
const FILLERS = ['um', 'uh', 'erm', 'er', 'hmm', 'like', 'you know', 'i mean']
const COMPLEX = [/\bwhich\b|\bwho\b|\bwhere\b/, /\bif\b.*\bwould\b|\bwould\b/, /\bhave been\b|\bhas been\b|\bhad\b/, /\balthough\b|\beven though\b|\bwhile\b/, /\bwas \w+ing\b|\bwere \w+ing\b/, /\bused to\b/, /\bwill\b|\bgoing to\b/]
const SPEECH_ERRORS = ERRORS.filter(([, bad]) => bad !== 'i' && bad !== 'a + unli')
const half = (v) => Math.max(3, Math.min(8.5, Math.round(v * 2) / 2))

export function reviewSpeaking(transcript, seconds, card = {}, confidence = 0.8, { typed = false } = {}) {
  const text = (transcript || '').trim()
  const lower = ' ' + text.toLowerCase().replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ') + ' '
  const words = text ? lower.trim().split(' ') : []
  const n = words.length
  const mins = Math.max(seconds, 1) / 60
  const wpm = Math.round(n / mins)
  const count = (p) => (lower.match(new RegExp(' ' + p + ' ', 'g')) || []).length
  const fillers = FILLERS.reduce((s, f) => s + count(f), 0)
  const linkers = S_LINKERS.filter((l) => lower.includes(' ' + l + ' '))
  const unique = new Set(words).size
  const ttr = n ? unique / n : 0
  const longWords = words.filter((w) => w.length >= 8).length
  const phraseHits = (card.phrases || []).filter((p) => {
    const key = p.toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/).filter((w) => w.length > 3)
    return key.length && key.filter((w) => lower.includes(' ' + w + ' ')).length >= Math.ceil(key.length * 0.7)
  })
  const complex = COMPLEX.filter((re) => re.test(lower)).length
  const mistakes = []
  for (const [re, bad, good, why] of SPEECH_ERRORS) { const m = text.match(re); if (m) mistakes.push({ bad: m[0], good, why }) }

  // Fluency & Coherence: tezlik (110–160 so'z/daqiqa ideal), davomiylik, bog'lovchilar, to'ldiruvchi so'zlar
  // Matn qo'lda yozilgan bo'lsa (nutqni tanimaydigan brauzer) tezlik va talaffuzni o'lchab bo'lmaydi — neytral
  const pace = typed ? 0.5 : wpm >= 110 && wpm <= 170 ? 1 : wpm >= 85 ? 0.5 : 0
  const fc = half(3.5 + Math.min(seconds / 120, 1) * 2 + pace + Math.min(linkers.length, 6) * 0.3 - Math.min(fillers / Math.max(n / 50, 1), 3) * 0.4)
  const lr = half(3.5 + ttr * 3.5 + Math.min(longWords / Math.max(n, 1) * 20, 1.5) + Math.min(phraseHits.length, 3) * 0.4)
  const gra = half(4.5 + Math.min(complex, 6) * 0.4 - mistakes.length * 0.5 + (n >= 150 ? 0.5 : 0))
  const pr = typed ? half((fc + lr + gra) / 3) : half(4 + Math.max(0, Math.min(1, confidence)) * 3.5)
  let overall = Math.round(((fc + lr + gra + pr) / 4) * 2) / 2
  // Juda qisqa nutq yuqori ball ololmaydi
  if (seconds < 45 || n < 60) overall = Math.min(overall, 5)
  else if (seconds < 90 || n < 120) overall = Math.min(overall, 6)

  const strengths = []
  if (seconds >= 100) strengths.push('Deyarli 2 daqiqa to‘xtamasdan gapirdingiz — Part 2 uchun aynan shu kerak.')
  if (pace === 1 && !typed) strengths.push(`Tezlik tabiiy: daqiqasiga ${wpm} so‘z.`)
  if (linkers.length >= 4) strengths.push(`Bog‘lovchilar yaxshi: ${linkers.slice(0, 4).join(', ')}.`)
  if (phraseHits.length) strengths.push(`Kartadagi iboralarni ishlatdingiz: “${phraseHits.join('”, “')}”.`)
  if (complex >= 4) strengths.push('Murakkab gap tuzilmalari bor (which/who, would, have been…).')

  const tips = []
  if (seconds < 100) tips.push('2 daqiqani to‘ldiring: har bir bandga 3–4 gap — fakt, tafsilot, misol, his-tuyg‘u.')
  if (!typed && wpm < 100) tips.push('Sekinroq tayyorgarlik — tezroq nutq: tayyorgarlik daqiqasida faqat kalit so‘zlarni yozing.')
  if (!typed && wpm > 180) tips.push('Juda tez gapiryapsiz — ba’zan to‘xtab, fikrni ta’kidlang.')
  if (fillers >= 4) tips.push(`To‘ldiruvchi so‘zlar ko‘p (${fillers} ta: um, like…). O‘rniga “Let me think…”, “Well, …” deng.`)
  if (linkers.length < 4) tips.push('Ko‘proq bog‘lovchi: First of all, Apart from that, What I liked most was…, In the end…')
  if (ttr < 0.45) tips.push('Bir xil so‘zlar takrorlanyapti — sinonim ishlating (good → fantastic, useful, rewarding).')
  if (complex < 3) tips.push('Murakkab gaplar qo‘shing: “…, which was…”, “If I had…, I would…”, “I have been… since…”.')
  if (!phraseHits.length && card.phrases?.length) tips.push(`Kartadagi iboralardan 2–3 tasini ishlating, masalan: “${card.phrases[0]}”.`)
  tips.push(typed ? 'Talaffuz va tezlik baholanmadi (matn qo‘lda yozildi) — Chrome yoki Edge’da mikrofon bilan gapiring.' : 'Talaffuz bahosi brauzerning nutqni tanish aniqligiga asoslangan — taxminiy.')

  return {
    source: 'offline',
    overall,
    criteria: [
      { name: 'Fluency & Coherence', score: fc },
      { name: 'Lexical Resource', score: lr },
      { name: 'Grammatical Range & Accuracy', score: gra },
      { name: 'Pronunciation', score: pr },
    ],
    strengths, mistakes, tips,
    improved: card.model || '',
    followups: card.part3 || [],
    stats: { words: n, seconds: Math.round(seconds), wpm: typed ? null : wpm, fillers, linkers: linkers.length },
  }
}
