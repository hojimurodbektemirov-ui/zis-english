// Practice bo'limi: javoblarni tekshirish (diktant, nutq) va natijalarni brauzerda saqlash.

// So'zlarga ajratish: kichik harf, tinish belgilarisiz, apostrof bir xil, raqamlar so'z bilan teng
const NUM = { 0: 'zero', 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten', 11: 'eleven', 12: 'twelve', 15: 'fifteen', 20: 'twenty', 30: 'thirty', 50: 'fifty', 100: 'hundred' }
export function words(s) {
  return String(s || '').toLowerCase().replace(/[’‘`]/g, "'").replace(/[^a-z0-9'\s-]/g, ' ').replace(/-/g, ' ')
    .split(/\s+/).filter(Boolean).map((w) => NUM[w] || w)
}

// Ikki so'z ketma-ketligining eng uzun umumiy qismi (LCS) — tushib qolgan va ortiqcha so'zlarni topadi
function lcs(a, b) {
  const m = a.length, n = b.length
  const d = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0))
  for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) d[i][j] = a[i] === b[j] ? d[i + 1][j + 1] + 1 : Math.max(d[i + 1][j], d[i][j + 1])
  return d
}

// Diktant: kutilgan gapdagi har bir so'z — to'g'ri yozildimi. → { parts: [{ w, ok }], extra: [...], score, total }
export function diffWords(expected, typed) {
  const orig = String(expected).split(/\s+/).filter(Boolean)
  const exp = orig.map((w) => words(w).join(' '))
  const got = words(typed)
  const flat = exp.flatMap((w, i) => w.split(' ').filter(Boolean).map((x) => [x, i]))
  const a = flat.map(([x]) => x)
  const d = lcs(a, got)
  const okIdx = new Set(), used = new Set()
  let i = 0, j = 0
  while (i < a.length && j < got.length) {
    if (a[i] === got[j]) { okIdx.add(i); used.add(j); i++; j++ } else if (d[i + 1][j] >= d[i][j + 1]) i++; else j++
  }
  const okWord = orig.map((_, k) => flat.every(([, wi], fi) => wi !== k || okIdx.has(fi)))
  const parts = orig.map((w, k) => ({ w, ok: okWord[k] }))
  const extra = got.filter((_, k) => !used.has(k))
  const score = okWord.filter(Boolean).length
  return { parts, extra, score, total: orig.length }
}

// Nutq (shadowing): aytilgan matn namunaga qanchalik mos — 0..100
export function similarity(expected, said) {
  const a = words(expected), b = words(said)
  if (!a.length) return 0
  const d = lcs(a, b)
  return Math.round((d[0][0] / Math.max(a.length, b.length)) * 100)
}

// Bajarilgan mashqlar: { [id]: eng yaxshi foiz } — har foydalanuvchiga alohida
const key = (uid) => 'zis-practice:' + (uid || 'guest')
export function readProgress(uid) { try { return JSON.parse(localStorage.getItem(key(uid)) || '{}') } catch (e) { return {} } }
export function saveProgress(uid, id, pct) {
  const p = readProgress(uid)
  const first = !(id in p)
  p[id] = Math.max(p[id] ?? 0, Math.round(pct))
  try { localStorage.setItem(key(uid), JSON.stringify(p)) } catch (e) {}
  return first
}

// Serverdagi yozuvlardan ({ ref, accuracy }) tiklash: { [id]: eng yaxshi foiz }
export function bestFromRefs(rows, prefix) {
  const best = {}
  for (const { ref, accuracy } of rows || []) {
    if (!ref?.startsWith(prefix)) continue
    const id = ref.slice(prefix.length)
    best[id] = Math.max(best[id] ?? 0, Math.round((+accuracy || 0) * 100))
  }
  return best
}

// Test variantlarini aralashtirish (to'g'ri javob har doim "A" bo'lib qolmasin); answer indeksi yangilanadi
export function shuffleOptions(qs, rnd = Math.random) {
  return qs.map((q) => {
    if (q.type !== 'mcq') return q
    const idx = q.options.map((_, i) => i)
    for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]] }
    return { ...q, options: idx.map((i) => q.options[i]), answer: idx.indexOf(q.answer) }
  })
}

// Rasmli lug'at testi: har so'z uchun "qaysi rasm?" savoli, 3 ta chalg'ituvchi bilan
export function pictureQuiz(words, rnd = Math.random) {
  return words.map(([emoji, en], k) => {
    const others = words.filter((_, j) => j !== k).map((w) => w[0]).sort(() => rnd() - 0.5).slice(0, 3)
    return { type: 'mcq', text: `Which picture is “${en}”?`, options: [emoji, ...others], answer: 0, explain: '' }
  })
}

// Speaking/Writing: qaysi foydali iboralar ishlatilgan
const flat = (s) => ' ' + String(s || '').toLowerCase().replace(/[’‘`]/g, "'").replace(/[^a-z0-9'\s]/g, ' ').replace(/\s+/g, ' ') + ' '
export const phrasesUsed = (text, phrases) => phrases.filter((p) => flat(text).includes(flat(p)))
export const countWords = (text) => (String(text).trim() ? String(text).trim().split(/\s+/).length : 0)

// Yakuniy ball (0–100): iboralar, hajm va o'quvchi belgilagan reja bandlari
export function productiveScore({ words, target, used, phrases, ticked, points, max }) {
  const len = max && words > max * 1.3 ? 0.7 : Math.min(words / target, 1)
  return Math.round(100 * (0.35 * (phrases ? used / phrases : 1) + 0.35 * len + 0.3 * (points ? ticked / points : 1)))
}
