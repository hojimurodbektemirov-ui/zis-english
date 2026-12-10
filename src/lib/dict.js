// So'z ma'nosi: avval platforma lug'ati (darsliklardagi so'zlar), keyin ochiq lug'at API'lari:
// inglizcha izoh — dictionaryapi.dev, o'zbekcha tarjima — MyMemory. Natija brauzerda keshlanadi.
import { BOOKS, KIDS_UNITS } from '../data/content.js'

let local = null
function localMap() {
  if (local) return local
  local = new Map()
  const add = (w) => { const k = w.en.toLowerCase(); if (!local.has(k)) local.set(k, w.uz) }
  Object.values(BOOKS).forEach((b) => b.units.forEach((u) => u.words.forEach(add)))
  KIDS_UNITS.forEach((u) => u.words.forEach(add))
  return local
}

export const cleanWord = (raw) => String(raw).toLowerCase().replace(/’/g, "'").replace(/[^a-z'-]/g, '').replace(/^['-]+|['-]+$/g, '').replace(/'s$/, '')

// Oddiy so'z yasalishini qaytarish: studies → study, stopped → stop, making → make
export function baseForms(w) {
  const f = [w, w.replace(/ies$/, 'y'), w.replace(/es$/, ''), w.replace(/s$/, ''), w.replace(/ied$/, 'y'), w.replace(/([^aeiou])\1(ed|ing)$/, '$1'),
    w.replace(/ed$/, ''), w.replace(/d$/, ''), w.replace(/ing$/, ''), w.replace(/ing$/, 'e'), w.replace(/ly$/, ''), w.replace(/ily$/, 'y')]
  return f.filter((x, i) => x.length > 1 && f.indexOf(x) === i)
}

const CACHE_KEY = 'zis-dict-v1'
let cache = null
function getCache() { if (!cache) { try { cache = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}') } catch (e) { cache = {} } } return cache }
function putCache(k, v) { const c = getCache(); c[k] = v; const keys = Object.keys(c); if (keys.length > 800) delete c[keys[0]]; try { localStorage.setItem(CACHE_KEY, JSON.stringify(c)) } catch (e) {} }

async function definition(w) {
  for (const f of baseForms(w).slice(0, 5)) {
    try {
      const r = await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(f))
      if (!r.ok) continue
      const j = await r.json()
      const m = j[0]?.meanings?.[0]
      if (m) return { base: j[0].word, pos: m.partOfSpeech, def: m.definitions[0]?.definition || '', phon: j[0].phonetic || j[0].phonetics?.find((p) => p.text)?.text || '' }
    } catch (e) { /* tarmoq yo'q — keyingisi */ }
  }
  return null
}

async function translate(w) {
  try {
    const r = await fetch('https://api.mymemory.translated.net/get?langpair=en|uz&q=' + encodeURIComponent(w))
    const t = (await r.json())?.responseData?.translatedText
    if (t && t.toLowerCase() !== w && !/MYMEMORY|QUERY LENGTH|INVALID/i.test(t)) return t
  } catch (e) { /* tarmoq yo'q */ }
  return null
}

// { en, base, uz, def, pos, phon, source }
export async function lookup(raw) {
  const w = cleanWord(raw)
  if (!w) return null
  const c = getCache()[w]
  if (c) return c
  const m = localMap()
  const hit = baseForms(w).find((f) => m.has(f))
  const [d, mt] = await Promise.all([definition(w), hit ? null : translate(w)])
  let uz = hit ? m.get(hit) : mt
  if (!uz && d?.base && d.base !== w) uz = m.get(d.base) || await translate(d.base)
  const out = { en: w, base: d?.base || hit || w, uz: uz || '', def: d?.def || '', pos: d?.pos || '', phon: d?.phon || '', source: hit ? 'platforma' : 'avtomatik' }
  if (out.uz || out.def) putCache(w, out)
  return out
}
