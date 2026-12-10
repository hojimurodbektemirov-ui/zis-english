// O'quvchi yo'l xaritasi (A1 → C2) uchun sof hisob-kitob — Roadmap komponenti va testlar ishlatadi.
import * as E from './engine.js'

// Soatlar — Cambridge English "guided learning hours" taxminiy jami qiymatlari.
export const ROAD = [
  { lvl: 'A1', name: 'Boshlang‘ich', hours: 100, words: 60, band: null, can: 'Oddiy so‘zlar va iboralar bilan tanishish, o‘zi haqida gapirish.' },
  { lvl: 'A2', name: 'Elementar', hours: 200, words: 150, band: null, can: 'Kundalik mavzularda qisqa suhbat, oddiy matn va xat.' },
  { lvl: 'B1', name: 'O‘rta', hours: 400, words: 300, band: 4.5, can: 'Tanish mavzularda erkin gapirish, asosiy fikrni tushunish. Multilevel: 38+.' },
  { lvl: 'B2', name: 'O‘rtadan yuqori', hours: 600, words: 500, band: 5.5, can: 'Murakkab matnlar, munozara, IELTS 5.5–6.5. Multilevel: 51+.' },
  { lvl: 'C1', name: 'Ilg‘or', hours: 800, words: 800, band: 7, can: 'Akademik va kasbiy til, IELTS 7.0–8.0. Multilevel: 65+.' },
  { lvl: 'C2', name: 'Mukammal', hours: 1100, words: 1200, band: 8.5, can: 'Ona tiliga yaqin daraja, IELTS 8.5+.' },
]

// Joriy daraja: oxirgi daraja testi; bo'lmasa — sinfga qarab taxmin
export function currentLevel(placement, grade) {
  if (placement?.level && E.CEFR.includes(placement.level)) return { lvl: placement.level, sure: true }
  const g = +grade || 5
  return { lvl: g <= 4 ? 'A1' : g <= 9 ? 'A2' : 'B1', sure: false }
}

// Keyingi darajaga o'tish shartlari va ularning bajarilishi
export function nextSteps({ cur, placement, learned, bestBand, streak }) {
  const k = E.CEFR.indexOf(cur)
  const next = ROAD[k + 1]
  if (!next) return { next: null, steps: [] }
  const steps = [
    { t: `Daraja testida ${next.lvl} natija`, ok: !!placement && E.CEFR.indexOf(placement.level) >= k + 1, have: placement ? placement.level : 'topshirilmagan', href: '/cefr' },
    { t: `${next.words} ta so‘zni yodlash (Smart Review)`, ok: learned >= next.words, have: `${learned} / ${next.words}`, pct: Math.min(100, (learned / next.words) * 100), href: '/app/words' },
    { t: 'Kamida 7 kunlik zanjir (muntazamlik)', ok: streak >= 7, have: `${streak} kun`, pct: Math.min(100, (streak / 7) * 100), href: '/app' },
  ]
  if (next.band) steps.push({ t: `IELTS mock: band ${next.band}+`, ok: bestBand != null && bestBand >= next.band, have: bestBand != null ? `band ${bestBand}` : 'mock yo‘q', href: '/app/exam' })
  return { next, steps }
}
