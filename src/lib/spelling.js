// Spelling mashqlari mantig'i: harf plitkalari, aralash harflar, tushib qolgan harf, ball

const ABC = 'abcdefghijklmnopqrstuvwxyz'
const VOWELS = 'aeiou'

const shuffle = (a, rnd = Math.random) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }

// Aralash harflar: so'z harflari, lekin asl tartibda emas (agar boshqacha tartib bo'lishi mumkin bo'lsa)
export function scramble(word, rnd = Math.random) {
  const a = [...word]
  if (new Set(a).size < 2) return a
  for (let k = 0; k < 20; k++) { const b = shuffle(a, rnd); if (b.join('') !== word) return b }
  return [...a.slice(1), a[0]]
}

// Klaviatura: so'zdagi har xil harflar + chalg'ituvchi harflar, jami kamida `size` ta
export function letterTiles(word, size = 10, rnd = Math.random) {
  const own = [...new Set(word)]
  const extra = shuffle([...ABC].filter((c) => !own.includes(c)), rnd).slice(0, Math.max(0, size - own.length))
  return shuffle([...own, ...extra], rnd)
}

// Tushib qolgan harf: unli harflardan biri (yo'q bo'lsa — birinchi harfdan boshqa istalgani)
export function blankIndex(word, rnd = Math.random) {
  const v = [...word].map((c, i) => (VOWELS.includes(c) ? i : -1)).filter((i) => i >= 0)
  const pool = v.length ? v : [...word].map((_, i) => i).slice(1)
  return pool.length ? pool[Math.floor(rnd() * pool.length)] : 0
}

// Tushib qolgan harf uchun 3 ta tanlov: to'g'ri harf + o'xshash (unli bo'lsa — unlilar) 2 ta
export function blankOptions(ch, rnd = Math.random) {
  const near = (VOWELS.includes(ch) ? VOWELS : ABC.replace(/[aeiou]/g, '')).replace(ch, '')
  return shuffle([ch, ...shuffle([...near], rnd).slice(0, 2)], rnd)
}

// So'z uchun ball: xatosiz — 1, 1–2 xato — 0.5, ko'p xato — 0.25
export const wordScore = (mistakes) => (mistakes === 0 ? 1 : mistakes <= 2 ? 0.5 : 0.25)
export const stars = (pct) => (pct >= 90 ? 3 : pct >= 60 ? 2 : 1)

// Ekrandagi klaviatura: keng ekranda QWERTY, telefonda alifbo tartibida 6 tadan (tugmalar ≥40 px sig'ishi uchun)
export const QWERTY = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']
export const ABC_ROWS = ['abcdef', 'ghijkl', 'mnopqr', 'stuvwx', 'yz']

// 3 qadamli mashq: 1 — so'z ko'rinadi va kerakli tugma yonadi, 2 — so'z ko'rinadi, 3 — so'z yashirin (xotiradan)
export const STEPS = 3

// Test: yozilgan javoblarni tekshirish (katta-kichik harf va bo'shliqlar hisobga olinmaydi)
export function checkTest(answers, words) {
  const ok = words.map((w, i) => (answers[i] || '').trim().toLowerCase() === w)
  return { ok, n: ok.filter(Boolean).length }
}

// Rasm faqat Wikimedia'dan (boshqa domendagi manzil ko'rsatilmaydi — ustoz ro'yxatlari bazadan hammaga chiqadi)
export const safeImg = (u) => (typeof u === 'string' && /^https:\/\/(upload|thumb)\.wikimedia\.org\/[^\s"'<>]+$/.test(u) ? u : '')

// Bazadagi ustoz ro'yxatini o'yinga mos holga keltirish (buzuq so'zlar tushib qoladi)
export const rowToList = (r) => ({
  id: 't-' + r.id, rowId: r.id, userId: r.userId, emoji: '📝', title: String(r.title || ''), author: String(r.data?.author || '').slice(0, 60),
  words: (Array.isArray(r.data?.words) ? r.data.words : []).filter((w) => typeof w?.w === 'string' && /^[a-z]{2,20}$/.test(w.w))
    .map((w) => ({ w: w.w, uz: String(w.uz || '').slice(0, 60), e: String(w.e || '🔤').slice(0, 8), img: safeImg(w.img) })),
})

// Ota-onalarga beriladigan yopiq sahifa manzili (menyusiz). Ro'yxat tahrirlansa ham manzil o'zgarmaydi
export const shareUrl = (origin, base, id) => origin + base.replace(/\/*$/, '/') + 'mashq/' + id
