// IELTS laboratoriyasi qo'shimchalari: kunlik reja, shadowing gaplari, insho tahlili va "tabiiyroq variant".
// Hammasi brauzerda hisoblanadi; server baholovchisi (api.aiReview) xatolarini ham qabul qiladi.

// ── Listening: Shadowing (eshit → takrorla) uchun IELTS Section 1–2 uslubidagi gaplar ──
export const SHADOW_LINES = [
  'The library will be closed on Monday because of the public holiday.',
  'Most of the visitors arrived by train rather than by car.',
  'You need to register at least two weeks before the course begins.',
  'The museum has recently opened a new gallery on the second floor.',
  'Students are advised to bring their own laptops to the workshop.',
  'Prices have risen by roughly fifteen per cent over the past decade.',
  'The guided tour starts at half past nine outside the main entrance.',
  'Could you spell your surname for me, please?',
  'Parking is free for the first two hours, after that it costs three pounds.',
  'The new sports centre will include a swimming pool and a climbing wall.',
  'Applications must be submitted online by the end of the month.',
  'Researchers found that the birds return to the same nest every spring.',
]

// ── Kunlik reja: maqsad, imtihon sanasi va eng zaif ko'nikmaga qarab ──
export const DAILY_TASKS = {
  listening: ['Shadowing: 6 ta gapni 90% dan yuqori takrorlang', 'Shadowing diktanti: 6 ta gapni eshitib yozing', '1.15× tezlikda 6 ta gapni takrorlang'],
  reading: ['Reading: 1 ta matn, 20 daqiqada', 'Dalil gaplarni marker bilan belgilab, sinonimlarni yozing', 'Xato qilgan savol turidan bitta matn ishlang'],
  writing: ['Writing Task 2: 40 daqiqada 1 ta insho', '“Tabiiyroq variant”dan 5 ta iborani yozib oling', 'Task 1: 20 daqiqada grafik tavsifi'],
  speaking: ['Speaking Part 2: 1 ta kartochka, 2 daqiqa', '“um, uh, like” ni 3 tadan kamga tushiring', 'Yaxshilangan javobni eshitib, qayta gapiring'],
}
const SKILL_IDS = ['listening', 'reading', 'writing', 'speaking']

// skills — skillBands() natijasi ({ listening: 6 | null, ... }); goal — { band, date: 'YYYY-MM-DD' }
export function dailyPlan(skills = {}, goal = {}, today = new Date()) {
  const known = SKILL_IDS.filter((s) => skills[s] != null)
  const now = known.length ? Math.min(...known.map((s) => skills[s])) : 5.5
  const target = goal.band || 6.5
  const t0 = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())
  const days = goal.date ? Math.max(1, Math.round((Date.parse(goal.date) - t0) / 864e5)) : 60
  const gap = Math.max(0, target - now)
  // 0.5 band ≈ 14 soatlik mashq (taxminiy), kunlarga bo'lingan; 30–180 daqiqa oralig'ida
  const minutes = Math.min(180, Math.max(30, Math.round((gap * 2 * 14 * 60) / days / 5) * 5))
  const order = [...SKILL_IDS].sort((a, b) => (skills[a] ?? now) - (skills[b] ?? now) || SKILL_IDS.indexOf(a) - SKILL_IDS.indexOf(b))
  const count = minutes >= 90 ? 4 : minutes >= 60 ? 3 : 2
  const day = Math.floor(t0 / 864e5) % 3
  const tasks = order.slice(0, count).map((s) => ({ skill: s, text: DAILY_TASKS[s][day], band: skills[s] ?? null }))
  return { days, minutes, gap, tasks, dated: !!goal.date }
}

// ── Writing: insho statistikasi ──
const LINKERS = ['however', 'moreover', 'furthermore', 'in addition', 'on the other hand', 'for example', 'for instance', 'therefore', 'as a result', 'in conclusion', 'consequently', 'whereas', 'although', 'firstly', 'secondly', 'finally', 'overall', 'to sum up', 'nevertheless', 'in contrast']
const STOP = new Set(['that', 'they', 'their', 'them', 'this', 'with', 'have', 'will', 'from', 'were', 'what', 'when', 'which', 'there', 'some', 'more', 'also', 'than', 'should', 'would', 'could', 'because', 'these', 'those', 'such', 'into', 'about', 'only', 'other', 'many', 'much', 'very', 'been', 'being', 'does'])

export function essayStats(text) {
  const low = String(text).toLowerCase(), words = low.match(/[a-z']+/g) || []
  const n = words.length || 1
  const longShare = words.filter((w) => w.length >= 8).length / n
  const freq = {}
  for (const w of words) if (w.length > 3 && !STOP.has(w)) freq[w] = (freq[w] || 0) + 1
  const repeats = Object.entries(freq).filter(([, c]) => c >= 4).sort((a, b) => b[1] - a[1]).slice(0, 6)
  const linkers = LINKERS.filter((l) => new RegExp('\\b' + l + '\\b').test(low))
  const vocab = longShare >= 0.2 ? 'Yuqori' : longShare >= 0.12 ? 'O‘rta' : 'Past'
  return { words: words.length, longShare, vocab, repeats, linkers }
}

// ── "Tabiiyroq variant": akademik uslubga yaqinroq almashtirishlar ──
// [qidiruv, almashtirish, sabab]
export const NATURAL = [
  [/\bIn my opinion,? I think\b/g, 'In my opinion,', 'Bir xil ma’no ikki marta.'],
  [/\bi\b(?=[\s,.'’])/g, 'I', '“I” doim katta harf bilan.'],
  // useful, university, one — harf unli, lekin tovush undosh: "a" qoladi
  [/\ba (?=(?:[ai]|e(?!u)|o(?!ne)|u(?!s[eu]|ni|r[oa]))\w)/g, 'an ', 'Unli tovushdan oldin “an”.'],
  [/\bdiscuss about\b/gi, 'discuss', '“discuss” predlogsiz ishlatiladi.'],
  [/\bvery good\b/gi, 'highly beneficial', 'Kuchliroq sifat.'],
  [/\bvery bad\b/gi, 'harmful', 'Kuchliroq sifat.'],
  [/\bvery important\b/gi, 'crucial', 'Kuchliroq sifat.'],
  [/\bvery big\b/gi, 'considerable', 'Kuchliroq sifat.'],
  [/\bget a job\b/gi, 'find employment', 'Akademik uslub.'],
  [/\bbig problem\b/gi, 'serious drawback', 'Akademik uslub.'],
  [/\bkids\b/gi, 'young people', 'Rasmiy uslub.'],
  [/\bdon't\b/gi, 'do not', 'Rasmiy yozuvda qisqartma ishlatilmaydi.'],
  [/\bcan't\b/gi, 'cannot', 'Rasmiy yozuvda qisqartma ishlatilmaydi.'],
  [/\bdoesn't\b/gi, 'does not', 'Rasmiy yozuvda qisqartma ishlatilmaydi.'],
  [/\bisn't\b/gi, 'is not', 'Rasmiy yozuvda qisqartma ishlatilmaydi.'],
]
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// mistakes — baholovchi topgan [{ bad, good }]; matnda aynan bor va 3+ harfli bo'lsa almashtiriladi
export function naturalize(text, mistakes = []) {
  let t = String(text); const notes = []
  for (const m of mistakes) {
    const bad = String(m?.bad || '').trim(), good = String(m?.good || '').trim()
    if (bad.length < 3 || !good || bad === good) continue
    // lookbehind ishlatilmaydi: eski Safari (16.4 dan oldin) uni bilmaydi
    const re = new RegExp('(^|[^A-Za-z])' + escRe(bad) + '(?![A-Za-z])', 'g')
    if (re.test(t)) { t = t.replace(re, (x, pre) => pre + good); notes.push({ bad, good, why: m.why || '' }) }
  }
  for (const [re, to, why] of NATURAL) {
    re.lastIndex = 0
    const hit = t.match(re)
    if (!hit) continue
    // gap boshidagi so'z katta harfini saqlaydi: "Kids" → "Young people"
    const sub = (x) => (/^[A-Z]/.test(x) && /^[a-z]/.test(to) ? to[0].toUpperCase() + to.slice(1) : to)
    notes.push({ bad: hit[0].trim(), good: sub(hit[0]).trim(), why }); t = t.replace(re, sub)
  }
  return { text: t, notes }
}

// So'zlar bo'yicha farq: [{ t, op: 'same' | 'del' | 'ins' }] — bo'shliqlar 'same' bo'lib qoladi
export function tokenDiff(a, b) {
  const A = String(a).split(/(\s+)/), B = String(b).split(/(\s+)/), n = A.length, m = B.length
  const d = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1))
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) d[i][j] = A[i] === B[j] ? d[i + 1][j + 1] + 1 : Math.max(d[i + 1][j], d[i][j + 1])
  const out = []; let i = 0, j = 0
  const push = (t, op) => { const last = out[out.length - 1]; if (last && last.op === op) last.t += t; else out.push({ t, op }) }
  while (i < n && j < m) {
    if (A[i] === B[j]) { push(A[i], 'same'); i++; j++ } else if (d[i + 1][j] >= d[i][j + 1]) push(A[i++], 'del'); else push(B[j++], 'ins')
  }
  while (i < n) push(A[i++], 'del')
  while (j < m) push(B[j++], 'ins')
  return out
}

// ── Speaking: to'ldiruvchi so'zlarni ajratish (transkriptda belgilash uchun) ──
const FILL_RE = /\b(um+|uh+|erm|er|hmm|like|you know|i mean)\b/gi
const LIKE_VERB = /\b(i|you|we|they|would|'d|to|do|don't|really|also|looks?|feels?|sounds?|seems?|just|would)\s+$/i
export const fillerCount = (text) => fillerParts(text).filter((p) => p.filler).length
export function fillerParts(text) {
  const s = String(text), out = []; let last = 0
  FILL_RE.lastIndex = 0
  for (let m; (m = FILL_RE.exec(s));) { // matchAll emas: Chrome 70 doskalarda yo'q
    // "I like it", "would like to", "looks like" — fe'l/predlog, to'ldiruvchi emas
    if (/^like$/i.test(m[0]) && LIKE_VERB.test(s.slice(Math.max(0, m.index - 12), m.index))) continue
    if (m.index > last) out.push({ t: s.slice(last, m.index), filler: false })
    out.push({ t: m[0], filler: true }); last = m.index + m[0].length
  }
  if (last < s.length) out.push({ t: s.slice(last), filler: false })
  return out
}
