// Ustoz kiritgan so'zlar uchun avtomatika: imlo tekshiruvi, rasm va o'zbekcha tarjima.
// Avval platforma lug'ati (1–4-sinf darslari, emoji bilan), keyin ochiq xizmatlar: dictionaryapi.dev (so'z bormi),
// datamuse (imlo takliflari), Wikipedia (rasm), dict.js lookup (tarjima).
import { KIDS_UNITS } from '../data/content.js'
import { SPELL_LISTS } from '../data/practice/spelling.js'
import { lookup } from './dict.js'
import { safeImg } from './spelling.js'
export { safeImg }

let known = null
export function platformWords() {
  if (known) return known
  known = new Map()
  for (const l of SPELL_LISTS) for (const w of l.words) known.set(w.w, { uz: w.uz, e: w.e })
  for (const u of KIDS_UNITS) for (const w of u.words) { const k = w.en.toLowerCase(); if (/^[a-z]+$/.test(k) && !known.has(k)) known.set(k, { uz: w.uz, e: w.pic }) }
  return known
}

// O'yinlar faqat kichik lotin harflari bilan ishlaydi
export const spellClean = (raw) => String(raw).toLowerCase().replace(/[^a-z]/g, '')
export const splitWords = (text) => [...new Set(String(text).split(/[\s,;.]+/).map(spellClean).filter((w) => w.length >= 2))].slice(0, 20)

export function editDistance(a, b) {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    prev = cur
  }
  return prev[b.length]
}

// Platforma lug'atidan yaqin so'zlar: qisqa so'zda 1 ta, uzunida 2 tagacha farq
export function suggestLocal(w, dict = platformWords(), max = 3) {
  const lim = w.length > 5 ? 2 : 1
  return [...dict.keys()].map((k) => [k, editDistance(w, k)]).filter(([, d]) => d > 0 && d <= lim).sort((a, b) => a[1] - b[1]).slice(0, max).map(([k]) => k)
}


const getJson = async (url) => { const r = await fetch(url); if (!r.ok) throw Object.assign(new Error(r.status), { status: r.status }); return r.json() }

async function exists(w) {
  try { await getJson('https://api.dictionaryapi.dev/api/v2/entries/en/' + w); return true } catch (e) { return e.status === 404 ? false : null }
}
async function webSuggest(w) {
  try { return (await getJson('https://api.datamuse.com/sug?max=5&s=' + w)).map((x) => spellClean(x.word)).filter((x) => x && x !== w) } catch (e) { return [] }
}
async function picture(w) {
  try { const j = await getJson('https://en.wikipedia.org/api/rest_v1/page/summary/' + w); return j.type === 'standard' ? safeImg(j.thumbnail?.source) : '' } catch (e) { return '' }
}

// Bitta so'z → { w, uz, e, img, ok, suggest }. ok: true — to'g'ri, false — lug'atda yo'q (takliflar bor), null — tekshirib bo'lmadi
export async function autoWord(w) {
  const k = platformWords().get(w)
  if (k) return { w, uz: k.uz, e: k.e, img: '', ok: true, suggest: [] }
  const ok = await exists(w)
  if (ok === false) return { w, uz: '', e: '🔤', img: '', ok, suggest: [...new Set([...suggestLocal(w), ...(await webSuggest(w))])].slice(0, 3) }
  const [info, img] = await Promise.all([lookup(w).catch(() => null), picture(w)])
  return { w, uz: info?.uz || '', e: img ? '' : '🔤', img, ok, suggest: [] }
}
