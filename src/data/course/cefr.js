// CEFR kursi: A1 → C1. Har bir daraja — modul. Darslar Course.jsx formatiga o'giriladi.
import { A1, A2 } from './cefrA.js'
import { B1, B2 } from './cefrB.js'
import { C1 } from './cefrC.js'

const KIND = { grammar: 'Grammatika', vocab: 'Lug‘at', skill: 'Ko‘nikma' }
const toLesson = (l) => ({
  id: l.id, title: l.title, level: KIND[l.kind] || l.kind, minutes: l.minutes, goal: l.intro,
  sections: [
    ...(l.points || []).map((p) => ({ h: p.h, p: p.t, ...(p.ex?.length ? { ex: p.ex.map((e) => [e]) } : {}) })),
    ...(l.tips?.length ? [{ h: 'Eslatma', tone: 'tip', list: l.tips }] : []),
  ],
  vocab: l.vocab, practice: l.practice,
})

const LEVELS = [
  ['A1', 'Beginner', 'Asoslar: to be, Present Simple, oddiy so‘zlar va o‘zini tanishtirish.', A1],
  ['A2', 'Elementary', 'O‘tgan va kelasi zamon, taqqoslash, sayohat va xarid. Cambridge A2 Key darajasi.', A2],
  ['B1', 'Intermediate', 'Present Perfect, shart gaplar, passive, phrasal verb. Multilevel 38+, IELTS 4.5–5.5.', B1],
  ['B2', 'Upper-intermediate', 'Murakkab zamonlar, reported speech, so‘z yasash, insho. Multilevel 51+, IELTS 5.5–6.5.', B2],
  ['C1', 'Advanced', 'Inversion, cleft, hedging, akademik lug‘at. Multilevel 65+, IELTS 7.0–8.0.', C1],
]

export const CEFR_COURSE = {
  eyebrow: 'Kurs · A1 → C1',
  title: 'CEFR: bosqichma-bosqich kurs',
  intro: 'Har bir darajada grammatika, lug‘at va ko‘nikma darslari: qoida → misollar (ovoz bilan) → mashq. Darajangizni bilmasangiz, avval “Daraja testi”ni topshiring.',
  roadmap: [
    ['A1–A2', 'Kundalik muloqot asoslari. Har kuni 1 dars + 10 ta so‘z.'],
    ['B1–B2', 'Multilevel B1/B2 sertifikati va IELTS 5.5–6.5 uchun poydevor.'],
    ['C1', 'Akademik uslub: IELTS 7+ va Multilevel C1 (65–75 ball).'],
  ],
  modules: LEVELS.map(([id, name, desc, lessons]) => ({ id: 'cefr-' + id, title: `${id} · ${name}`, tag: id, desc, lessons: lessons.map(toLesson) })),
}
