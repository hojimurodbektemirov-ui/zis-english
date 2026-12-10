// Saytda ovoz bilan o'qiladigan barcha matnlar — admin panelidagi "Diktor ovozlari" shu ro'yxatni yaratadi.
// Yangi kontent qo'shilsa, shu yerga ham qo'shing (yoki manbani import qiling).
import { KIDS_UNITS, BOOKS, SPEAKING as SPEAK_LAB } from '../data/content.js'
import { LISTENING, SPEAKING } from '../data/exams.js'
import { LISTENING_TEST } from '../data/ieltsTest1.js'
import { VOICE_SAMPLE, normText } from './voice.js'

// → [{ text, g: 'f' | 'm', sample? }]
export function ttsCatalog() {
  const out = new Map()
  const add = (text, g = 'f') => { if (text) out.set(g + '|' + normText(text), { text: normText(text), g }) }
  KIDS_UNITS.forEach((u) => { add(u.phrase); u.words.forEach((w) => add(w.en)) })
  Object.values(BOOKS).forEach((b) => b.units.forEach((u) => u.words.forEach((w) => { add(w.en); add(w.example) })))
  SPEAK_LAB.forEach((s) => add(s.text))
  ;[LISTENING, ...LISTENING_TEST].forEach((sec) => sec.script.forEach(([who, t]) => add(t, who === 'M' ? 'm' : 'f')))
  SPEAKING.part1.forEach(([, qs]) => qs.forEach((q) => add(q)))
  SPEAKING.part3.forEach((q) => add(q))
  ;['Please start speaking now.', 'Thank you.'].forEach((t) => add(t))
  return [...out.values()]
}

// Aksent bo'yicha: { 'gb-f': [...], 'gb-m': [...] } (VOICE_SAMPLE — har aksentning o'z namunasi)
export function catalogFor(accent) {
  const pre = accent === 'en-US' ? 'us' : 'gb'
  const all = [...ttsCatalog(), { text: normText(VOICE_SAMPLE[accent]), g: 'f' }]
  return { [pre + '-f']: all.filter((x) => x.g === 'f').map((x) => x.text), [pre + '-m']: all.filter((x) => x.g === 'm').map((x) => x.text) }
}
