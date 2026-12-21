// O'quvchi taraqqiyoti: kunlik maqsad, faollik xaritasi, yutuqlar va IELTS maqsadi.
// Hammasi mavjud ma'lumotlardan (activity_log, word_reviews, exam_results) hisoblanadi —
// yangi server jadvali kerak emas. Shaxsiy sozlamalar (maqsad, imtihon sanasi) brauzerda saqlanadi.
import { dayOf, addDays, dayDiff, STREAK_MIN_XP, TIERS } from './engine.js'

// ── Kunlik maqsad ──
export const GOALS = [
  { xp: 20, name: 'Yengil', note: '≈ 1 dars · 5 daqiqa' },
  { xp: 40, name: 'Oddiy', note: '≈ 2 dars · 10 daqiqa' },
  { xp: 70, name: 'Jiddiy', note: '≈ 3–4 dars · 20 daqiqa' },
  { xp: 120, name: 'Kuchli', note: '≈ 6 dars · 30+ daqiqa' },
]
const key = (name, uid) => `zis-${name}-${uid || 'guest'}`
function readLS(k, fallback) { try { const v = localStorage.getItem(k); return v == null ? fallback : JSON.parse(v) } catch (e) { return fallback } }
function writeLS(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} }
export const getGoal = (uid) => { const g = +readLS(key('goal', uid), 20); return GOALS.some((x) => x.xp === g) ? g : 20 }
export const setGoal = (uid, xp) => writeLS(key('goal', uid), xp)

// ── Kunlar bo'yicha XP (Toshkent vaqti) ──
export function xpByDay(logs) {
  const m = {}
  for (const l of logs || []) { const d = dayOf(new Date(l.at)); m[d] = (m[d] || 0) + (l.xp || 0) }
  return m
}

// Joriy hafta (dushanba–yakshanba): har kun uchun XP, zanjir saqlanganmi, bugunmi
export const WEEKDAYS = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya']
export function weekStrip(map, today = dayOf()) {
  const dow = new Date(today + 'T00:00:00Z').getUTCDay() || 7
  const mon = addDays(today, 1 - dow)
  return WEEKDAYS.map((label, i) => {
    const d = addDays(mon, i)
    const xp = map[d] || 0
    return { day: d, label, xp, kept: xp >= STREAK_MIN_XP, today: d === today, future: d > today }
  })
}

// Faollik xaritasi: oxirgi `weeks` hafta (standart — 26), ustunlar — haftalar, qatorlar — kunlar (Du..Ya)
export function heatLevel(xp) { return xp <= 0 ? 0 : xp < STREAK_MIN_XP ? 1 : xp < 60 ? 2 : xp < 120 ? 3 : 4 }
export function heatmap(map, weeks = 17, today = dayOf()) {
  const dow = new Date(today + 'T00:00:00Z').getUTCDay() || 7
  const start = addDays(today, 1 - dow - (weeks - 1) * 7)
  const cols = []
  for (let w = 0; w < weeks; w++) {
    const col = []
    for (let i = 0; i < 7; i++) {
      const d = addDays(start, w * 7 + i)
      const xp = map[d] || 0
      col.push({ day: d, xp, level: d > today ? -1 : heatLevel(xp) })
    }
    cols.push(col)
  }
  return cols
}

// Eng uzun zanjir (kuniga ≥ 20 XP) va faol kunlar soni
export function streakStats(map) {
  const days = Object.keys(map).filter((d) => map[d] >= STREAK_MIN_XP).sort()
  let best = 0, run = 0, prev = null
  for (const d of days) { run = prev && dayDiff(d, prev) === 1 ? run + 1 : 1; best = Math.max(best, run); prev = d }
  const vals = Object.values(map)
  return { longest: best, activeDays: vals.filter((x) => x > 0).length, bestDay: vals.length ? Math.max(...vals) : 0 }
}

// ── Sayohat pasporti: faol (≥ 20 XP) kunlar soni ──
// shortcut: jurnal ~1 yillik, shuning uchun eng katta qiymat shu brauzerda saqlanadi; qurilmalar aro kerak bo'lsa — serverga
export function tripDays(uid, logs, streak = 0) {
  const active = Object.values(xpByDay(logs)).filter((x) => x >= STREAK_MIN_XP).length
  const n = Math.max(active, streak || 0, +readLS(key('trip', uid), 0) || 0)
  writeLS(key('trip', uid), n)
  return n
}

// ── Yil yakuni ──
// Dekabrda — shu yil, yanvarda — o'tgan yil, boshqa oylarda — null
export const reviewYear = (today) => { const y = +today.slice(0, 4), m = today.slice(5, 7); return m === '12' ? y : m === '01' ? y - 1 : null }
export function yearReview(logs, year) {
  const own = (logs || []).filter((l) => dayOf(new Date(l.at)).startsWith(year + '-'))
  const map = xpByDay(own)
  const months = Array(12).fill(0)
  for (const d in map) months[+d.slice(5, 7) - 1] += map[d]
  return { activeDays: Object.keys(map).length, bestDay: Math.max(0, ...Object.values(map)), months, bestMonth: months.indexOf(Math.max(...months)), xp: months.reduce((a, b) => a + b, 0), lessons: own.filter((l) => l.activity === 'lesson').length }
}

// ── Yutuqlar: har biri 4 bosqichli (Bronza → Kumush → Oltin → Olmos) ──
export const MEDALS = [
  { name: 'Bronza', color: '#C07A45', light: '#F3D3B5' },
  { name: 'Kumush', color: '#8C96A8', light: '#E3E7EE' },
  { name: 'Oltin', color: '#E0A800', light: '#FFE9A3' },
  { name: 'Olmos', color: '#6D5DF5', light: '#DCD7FF' },
]
export const ACHIEVEMENTS = [
  { id: 'streak', icon: 'flame', title: 'Olovli yo‘l', what: 'kunlik zanjir', unit: 'kun', steps: [3, 7, 30, 100] },
  { id: 'xp', icon: 'bolt', title: 'XP yig‘uvchi', what: 'jami XP', unit: 'XP', steps: [500, 2000, 10000, 40000] },
  { id: 'words', icon: 'cards', title: 'So‘z ustasi', what: 'yod olingan so‘z', unit: 'so‘z', steps: [25, 100, 400, 1200] },
  { id: 'lessons', icon: 'book', title: 'Dars qahramoni', what: 'tugatilgan dars', unit: 'dars', steps: [10, 50, 200, 500] },
  { id: 'perfect', icon: 'star', title: 'Benuqson', what: '100% natijali mashq', unit: 'ta', steps: [5, 25, 100, 300] },
  { id: 'duel', icon: 'swords', title: 'Duel ustasi', what: 'duel g‘alabasi', unit: 'g‘alaba', steps: [3, 15, 50, 150] },
  { id: 'exam', icon: 'pen', title: 'Imtihonga tayyor', what: 'AI tekshiruv va mock', unit: 'ta', steps: [1, 10, 30, 80] },
  { id: 'early', icon: 'sun', title: 'Erta turgan', what: 'soat 8:00 gacha mashq', unit: 'marta', steps: [1, 10, 30, 100] },
  { id: 'night', icon: 'moon', title: 'Tungi boyqush', what: '22:00 dan keyin mashq', unit: 'marta', steps: [1, 10, 30, 100] },
  { id: 'league', icon: 'trophy', title: 'Liga yulduzi', what: 'erishilgan liga', unit: '', steps: [2, 3, 4, 5], label: (v) => TIERS[Math.max(0, Math.min(4, v - 1))].name },
]

const hourTashkent = (iso) => +new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tashkent', hour: '2-digit', hourCycle: 'h23' }).format(new Date(iso))

// Yutuqlar uchun ko'rsatkichlar
export function achievementValues({ user = {}, logs = [], reviews = {} }) {
  const map = xpByDay(logs)
  const c = { lessons: 0, perfect: 0, duel: 0, exam: 0, early: 0, night: 0 }
  for (const l of logs) {
    if (l.activity === 'lesson') c.lessons++
    if (l.activity === 'duel_win') c.duel++
    if (l.activity === 'ai' || l.activity === 'mock') c.exam++
    if (['lesson', 'vocab', 'duel_win', 'duel_loss', 'ai', 'mock'].includes(l.activity)) {
      if (+l.accuracy >= 1) c.perfect++
      const h = hourTashkent(l.at)
      if (h >= 5 && h < 8) c.early++
      if (h >= 22 || h < 3) c.night++
    }
  }
  return {
    ...c,
    streak: Math.max(user.streakCount || 0, streakStats(map).longest),
    xp: user.xp || 0,
    words: Object.values(reviews || {}).filter((r) => (r.box || 0) >= 3).length,
    league: user.leagueTier || 1,
  }
}

// Har bir yutuq: nechta bosqich ochilgan, keyingisigacha progress
export function achievements(values) {
  return ACHIEVEMENTS.map((a) => {
    const v = values[a.id] || 0
    const tier = a.steps.filter((s) => v >= s).length // 0..4
    const next = a.steps[tier]
    const prev = tier ? a.steps[tier - 1] : 0
    const pct = next == null ? 100 : Math.max(0, Math.min(100, Math.round(((v - prev) / (next - prev)) * 100)))
    return { ...a, value: v, tier, next, pct, done: tier === a.steps.length }
  })
}

// Yangi ochilgan bosqichlar: oldin ko'rilganlar bilan solishtiriladi
export const seenAchievements = (uid) => readLS(key('ach', uid), null)
export const markAchievements = (uid, list) => writeLS(key('ach', uid), Object.fromEntries(list.map((a) => [a.id, a.tier])))
export function newlyUnlocked(list, seen) {
  if (!seen) return [] // birinchi marta — eski yutuqlar uchun bayram qilmaymiz
  return list.filter((a) => a.tier > (seen[a.id] || 0))
}

// ── IELTS maqsadi: band, imtihon sanasi, ko'nikmalar ──
export const getIeltsGoal = (uid) => readLS(key('ielts-goal', uid), { band: 6.5, date: '' })
export const setIeltsGoal = (uid, g) => writeLS(key('ielts-goal', uid), g)
export const BAND_STEPS = [4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9]

// 40 savollik Reading/Listening uchun taxminiy band (to'g'ri javob ulushidan)
const RAW40 = [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5]]
export function bandFromShare(score, max) {
  if (!max) return null
  const raw = Math.round((score / max) * 40)
  for (const [r, b] of RAW40) if (raw >= r) return b
  return raw > 0 ? 2 : 0
}
export const SKILLS = [
  { id: 'listening', name: 'Listening', to: '/ielts' },
  { id: 'reading', name: 'Reading', to: '/ielts' },
  { id: 'writing', name: 'Writing', to: '/app/exam' },
  { id: 'speaking', name: 'Speaking', to: '/app/exam' },
]
// Har ko'nikma bo'yicha oxirgi 3 natija o'rtachasi (0.5 ga yaxlitlanadi)
export function skillBands(results = [], mocks = []) {
  const by = { listening: [], reading: [], writing: [], speaking: [] }
  const rows = [...results].sort((a, b) => String(b.at).localeCompare(String(a.at)))
  for (const r of rows) {
    if (!by[r.section]) continue
    const b = r.band != null ? +r.band : r.score != null ? bandFromShare(+r.score, +r.maxScore) : null
    if (b != null && !Number.isNaN(b)) by[r.section].push(b)
  }
  for (const m of [...mocks].sort((a, b) => String(b.at).localeCompare(String(a.at)))) {
    if (m.exam && m.exam !== 'ielts') continue
    for (const s of ['listening', 'reading', 'writing', 'speaking']) if (m[s] != null) by[s].push(+m[s])
  }
  const avg = (a) => (a.length ? Math.round((a.slice(0, 3).reduce((x, y) => x + y, 0) / Math.min(3, a.length)) * 2) / 2 : null)
  return Object.fromEntries(Object.entries(by).map(([k, v]) => [k, avg(v)]))
}
export function overallBand(skills) {
  const v = Object.values(skills).filter((x) => x != null)
  if (v.length < 4) return null
  return Math.round((v.reduce((a, b) => a + b, 0) / 4) * 2) / 2
}
export function daysUntil(date, today = dayOf()) { return date ? dayDiff(date, today) : null }
