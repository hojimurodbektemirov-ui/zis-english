// Omad g'ildiragi: ro'yxat, aylanish va havola mantig'i (chizish — components/WheelCanvas.jsx)
export const TAU = Math.PI * 2

// Har qator — bitta ism. "Ali *3" — Ali uch barobar katta bo'lak oladi (1–100).
export function parseEntries(text) {
  const out = []
  String(text || '').split(/\r\n|\r|\n/).forEach((raw, line) => {
    const s = raw.trim()
    if (!s) return
    const m = s.match(/^(.*\S)\s*[*×]\s*(\d{1,3})$/)
    const w = m ? Number(m[2]) : 1
    out.push(m && w >= 1 && w <= 100 ? { name: m[1], w, line } : { name: s, w: 1, line })
  })
  return out
}

// Bo'laklar 0 burchakdan (o'ngdagi ko'rsatkich) soat yo'nalishida joylashadi
export function slices(entries) {
  const total = entries.reduce((s, e) => s + e.w, 0)
  let at = 0
  return entries.map((e) => { const from = (at / total) * TAU; at += e.w; return { from, to: (at / total) * TAU } })
}
export function indexAt(sl, rot) {
  const a = (((-rot % TAU) + TAU) % TAU)
  const i = sl.findIndex((s) => a < s.to)
  return i < 0 ? sl.length - 1 : i
}

// Kriptografik tasodif: to'xtash burchagi bir tekis tanlanadi, demak ehtimol bo'lak kattaligiga teng
export const randomUnit = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32

// Vaqt ulushi (0–1) → yo'l ulushi (0–1): tez tezlashadi, oxirida juda sekin to'xtaydi
const A = 0.08, FULL = A / 2 + (1 - A) / 4
export function spinPos(t) {
  if (t <= 0) return 0
  if (t >= 1) return 1
  return (t < A ? (t * t) / (2 * A) : A / 2 + ((1 - A) / 4) * (1 - ((1 - t) / (1 - A)) ** 4)) / FULL
}

// Ulashish: ro'yxat havolaning # qismida turadi, serverga yuborilmaydi
export const MAX_SHARE = 6000
export function encodeWheel({ title, text }) {
  const bytes = new TextEncoder().encode(JSON.stringify([title, text]))
  return btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
export function decodeWheel(code) {
  try {
    const bin = atob(code.replace(/-/g, '+').replace(/_/g, '/'))
    const [title, text] = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))))
    return typeof title === 'string' && typeof text === 'string' && text.trim() ? { title: title.slice(0, 60), text } : null
  } catch (e) { return null }
}
