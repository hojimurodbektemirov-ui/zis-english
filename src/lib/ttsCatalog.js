// Saytda ovoz bilan o'qiladigan barcha matnlar — admin panelidagi "Diktor ovozlari" shu ro'yxatni yaratadi.
// Yangi kontent qo'shilsa, shu yerga ham qo'shing (yoki manbani import qiling).
import { KIDS_UNITS, BOOKS, SPEAKING as SPEAK_LAB } from '../data/content.js'
import { LISTENING, SPEAKING } from '../data/exams.js'
import { LISTENING_TEST } from '../data/ieltsTest1.js'
import { VOICE_SAMPLE, normText } from './voice.js'
import { PRIMARY, speakerGender } from '../data/primary/index.js'
import { LISTENING_EX, BUSINESS_EX } from '../data/practice/listening.js'
import { DICTATION_TOPICS } from '../data/practice/dictation.js'
import { ARTICLES, CONVERSATIONS } from '../data/practice/listenSpeak.js'
import { sentences, speechParts } from '../data/practice/helpers.js'
import { READING_EX } from '../data/practice/reading.js'
import { GRAMMAR, TENSES } from '../data/practice/grammar.js'
import { PICTURE_TOPICS, WORD_SKILLS } from '../data/practice/words.js'
import { SPEAKING_TASKS, WRITING_TASKS } from '../data/practice/productive.js'

// → [{ text, g: 'f' | 'm', sample? }]
export function ttsCatalog() {
  const out = new Map()
  const add = (text, g = 'f') => { if (text) out.set(g + '|' + normText(text), { text: normText(text), g }) }
  KIDS_UNITS.forEach((u) => { add(u.phrase); u.words.forEach((w) => add(w.en)) })
  // 1–4-sinf: grammatika misollari, gaplar, chant, fonika, hikoyalar (qahramon jinsiga qarab)
  Object.values(PRIMARY).forEach((G) => G.units.filter((u) => !u.review).forEach((u) => {
    u.grammar.forEach((x) => x.ex.forEach((e) => add(e)))
    u.quiz.forEach(([p, o, a]) => add(p.replace('___', o[a])))
    u.order.forEach((o) => add(o + '.'))
    add(u.chant.join(' '))
    u.phonics.words.forEach((w) => add(w.split(' — ')[0]))
    u.story.text.forEach(([w, t]) => add(t, speakerGender(w) === 'F' ? 'f' : 'm'))
  }))
  Object.values(BOOKS).forEach((b) => b.units.forEach((u) => u.words.forEach((w) => { add(w.en); add(w.example) })))
  SPEAK_LAB.forEach((s) => add(s.text))
  ;[LISTENING, ...LISTENING_TEST].forEach((sec) => sec.script.forEach(([who, t]) => add(t, who === 'M' ? 'm' : 'f')))
  SPEAKING.part1.forEach(([, qs]) => qs.forEach((q) => add(q)))
  SPEAKING.part3.forEach((q) => add(q))
  ;['Please start speaking now.', 'Thank you.'].forEach((t) => add(t))
  // Practice: listening, business, diktant, maqolalar (gapma-gap) va suhbatlar
  ;[...LISTENING_EX, ...BUSINESS_EX].forEach((x) => x.script.forEach(([who, t]) => add(t, who === 'M' ? 'm' : 'f')))
  DICTATION_TOPICS.forEach((t) => t.levels.forEach((l) => l.forEach((x) => add(x))))
  ARTICLES.forEach((a) => sentences(a.text).forEach((x) => add(x)))
  CONVERSATIONS.forEach((c) => c.lines.forEach(([who, t]) => add(t, who === 'M' ? 'm' : 'f')))
  READING_EX.forEach((x) => x.text.flatMap(speechParts).forEach((t) => add(t)))
  ;[...GRAMMAR, ...TENSES, ...WORD_SKILLS].forEach((x) => (x.examples || []).forEach((e) => add(e)))
  PICTURE_TOPICS.forEach((t) => t.words.forEach(([, en]) => add(en)))
  ;[...SPEAKING_TASKS, ...WRITING_TASKS].forEach((x) => x.model.split(/\n+/).filter(Boolean).forEach((t) => add(t)))
  return [...out.values()]
}

// Aksent bo'yicha: { 'gb-f': [...], 'gb-m': [...] } (VOICE_SAMPLE — har aksentning o'z namunasi)
export function catalogFor(accent) {
  const pre = accent === 'en-US' ? 'us' : 'gb'
  const all = [...ttsCatalog(), { text: normText(VOICE_SAMPLE[accent]), g: 'f' }]
  return { [pre + '-f']: all.filter((x) => x.g === 'f').map((x) => x.text), [pre + '-m']: all.filter((x) => x.g === 'm').map((x) => x.text) }
}
