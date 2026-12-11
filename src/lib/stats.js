// Admin "Statistika": server (admin_stats) javobini va demo bazasini bir xil ko'rinishga keltiradi.
// Kunlar Toshkent vaqti bo'yicha (engine.dayOf).
import { ACTIVITIES, dayOf, addDays } from './engine.js'

export const DEVICE_LABEL = { phone: 'Telefon', tablet: 'Planshet', desktop: 'Kompyuter', unknown: 'Noma’lum' }
export const EXTRA_ACTIVITY = { exam: 'Imtihon (IELTS / CEFR)' }
export const activityLabel = (a) => ACTIVITIES[a]?.label || EXTRA_ACTIVITY[a] || a

export function deviceOf(ua = '') {
  if (/iPad|Tablet|PlayBook|Silk|(Android(?!.*Mobile))/i.test(ua)) return 'tablet'
  if (/Mobi|iPhone|iPod|Android|Opera Mini|IEMobile/i.test(ua)) return 'phone'
  return 'desktop'
}

// Toshkent vaqti bo'yicha hafta kuni (0 = Dushanba) va soat
const HOUR_FMT = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tashkent', hour: '2-digit', hourCycle: 'h23', weekday: 'short' })
const WD = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 }
export function dowHour(date) {
  const parts = Object.fromEntries(HOUR_FMT.formatToParts(date).map((p) => [p.type, p.value]))
  return { dow: WD[parts.weekday], hour: +parts.hour % 24 }
}

const n = (v) => Number(v) || 0

// Server javobi (snake_case) → sahifa uchun
export function fromServer(j) {
  const heat = Array.from({ length: 7 }, () => Array(24).fill(0))
  for (const h of j.heat || []) if (h.dow >= 0 && h.dow < 7 && h.hour >= 0 && h.hour < 24) heat[h.dow][h.hour] = n(h.n)
  const days = (j.days || []).map((d) => ({ day: String(d.day).slice(0, 10), active: n(d.active), logins: n(d.logins), activities: n(d.activities), xp: n(d.xp) }))
  const users = (j.users || []).map((u) => ({
    id: u.id, fullName: u.full_name || '—', login: u.login, role: u.role, grade: u.grade, classId: u.class_id, avatar: u.avatar,
    xpTotal: n(u.xp_total), level: n(u.level), streak: n(u.streak), lastSeen: u.last_seen || null,
    logins: n(u.logins), activities: n(u.activities), lessons: n(u.lessons), exams: n(u.exams), xp: n(u.xp), quests: n(u.quests),
    activeDays: n(u.active_days), spark: (u.spark || []).map(n),
  }))
  const recent = (j.recent || []).map((e) => ({ at: e.at, userId: e.user_id, type: e.type, device: e.device, activity: e.activity, topic: e.topic, xp: e.xp == null ? null : n(e.xp), accuracy: e.accuracy == null ? null : n(e.accuracy), exam: e.exam, section: e.section, label: e.label, band: e.band, level: e.level }))
    .sort((a, b) => String(b.at).localeCompare(String(a.at)))
  const byActivity = (j.by_activity || []).map((a) => ({ activity: a.activity, label: activityLabel(a.activity), n: n(a.n), xp: n(a.xp) })).sort((a, b) => b.n - a.n)
  const examN = users.reduce((s, u) => s + u.exams, 0)
  if (examN) byActivity.push({ activity: 'exam', label: activityLabel('exam'), n: examN, xp: 0 })
  const byDevice = (j.by_device || []).map((d) => ({ device: d.device, label: DEVICE_LABEL[d.device] || d.device, n: n(d.n) })).sort((a, b) => b.n - a.n)
  const prev = { active: n(j.prev?.active), logins: n(j.prev?.logins), activities: n(j.prev?.activities), xp: n(j.prev?.xp) }
  const totals = {
    active: users.filter((u) => u.activeDays > 0).length,
    logins: days.reduce((s, d) => s + d.logins, 0),
    activities: days.reduce((s, d) => s + d.activities, 0),
    xp: days.reduce((s, d) => s + d.xp, 0),
    quests: users.reduce((s, u) => s + u.quests, 0),
    lessons: users.reduce((s, u) => s + u.lessons, 0),
    exams: examN,
    users: users.length,
  }
  return { from: String(j.from).slice(0, 10), to: String(j.to).slice(0, 10), daysN: n(j.days_n) || days.length, days, byActivity, byDevice, heat, prev, users, recent, totals }
}

// Demo (oflayn) baza → server javobi bilan bir xil shakl
export function buildLocal(db, daysN = 30, now = new Date()) {
  const to = dayOf(now); const from = addDays(to, -(daysN - 1)); const pfrom = addDays(from, -daysN)
  const logins = db.logins || []; const logs = db.logs || []; const exams = db.examResults || []
  const dOf = (at) => dayOf(new Date(at))
  const inCur = (at) => dOf(at) >= from; const inPrev = (at) => { const d = dOf(at); return d >= pfrom && d < from }
  const ev = [...logins, ...logs, ...exams].map((e) => ({ userId: e.userId, at: e.at, day: dOf(e.at) }))
  const cur = ev.filter((e) => e.day >= from)
  const dayList = Array.from({ length: daysN }, (_, i) => addDays(from, i))
  const xpByUserDay = {}
  for (const l of logs) { const k = l.userId + '|' + dOf(l.at); xpByUserDay[k] = (xpByUserDay[k] || 0) + (l.xp || 0) }
  const quests = Object.entries(db.daily || {}).filter(([, d]) => d && d.questsClaimed && d.day >= from).map(([id]) => id)

  const days = dayList.map((day) => ({
    day,
    active: new Set(cur.filter((e) => e.day === day).map((e) => e.userId)).size,
    logins: logins.filter((l) => l.kind === 'login' && dOf(l.at) === day).length,
    activities: logs.filter((l) => dOf(l.at) === day).length,
    xp: logs.filter((l) => dOf(l.at) === day).reduce((s, l) => s + (l.xp || 0), 0),
  }))
  const group = (arr, key) => arr.reduce((m, x) => { const k = key(x); (m[k] = m[k] || []).push(x); return m }, {})
  const curLogs = logs.filter((l) => inCur(l.at))
  const by_activity = Object.entries(group(curLogs, (l) => l.activity)).map(([activity, xs]) => ({ activity, n: xs.length, xp: xs.reduce((s, l) => s + (l.xp || 0), 0) }))
  const by_device = Object.entries(group(logins.filter((l) => inCur(l.at)), (l) => l.device || 'unknown')).map(([device, xs]) => ({ device, n: new Set(xs.map((x) => x.userId)).size }))
  const heatSet = new Set(); const heat = {}
  for (const e of cur) { const { dow, hour } = dowHour(new Date(e.at)); const k = `${e.userId}|${e.day}|${dow}|${hour}`; if (heatSet.has(k)) continue; heatSet.add(k); heat[dow + '|' + hour] = (heat[dow + '|' + hour] || 0) + 1 }
  const last = {}
  for (const e of ev) if (!last[e.userId] || e.at > last[e.userId]) last[e.userId] = e.at
  const users = db.users.map((u) => {
    const ul = curLogs.filter((l) => l.userId === u.id)
    return {
      id: u.id, full_name: u.fullName, login: u.login || (u.email || '').split('@')[0], role: u.role, grade: u.grade, class_id: u.classId, avatar: u.avatar,
      xp_total: u.xp || 0, level: u.level || 0, streak: u.streakCount || 0, last_seen: last[u.id] || null,
      logins: logins.filter((l) => l.userId === u.id && l.kind === 'login' && inCur(l.at)).length,
      activities: ul.length, lessons: ul.filter((l) => l.activity === 'lesson').length,
      exams: exams.filter((x) => x.userId === u.id && inCur(x.at)).length,
      xp: ul.reduce((s, l) => s + (l.xp || 0), 0), quests: quests.filter((id) => id === u.id).length,
      active_days: new Set(cur.filter((e) => e.userId === u.id).map((e) => e.day)).size,
      spark: dayList.map((d) => xpByUserDay[u.id + '|' + d] || 0),
    }
  })
  const recent = [
    ...logins.filter((l) => inCur(l.at)).map((l) => ({ at: l.at, user_id: l.userId, type: l.kind, device: l.device })),
    ...curLogs.map((l) => ({ at: l.at, user_id: l.userId, type: 'activity', activity: l.activity, topic: l.topic, xp: l.xp, accuracy: l.accuracy })),
    ...exams.filter((x) => inCur(x.at)).map((x) => ({ at: x.at, user_id: x.userId, type: 'exam', exam: x.exam, section: x.section, label: x.label, band: x.band, level: x.level })),
  ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 300)
  return {
    from, to, days_n: daysN, days, by_activity, by_device, users, recent,
    heat: Object.entries(heat).map(([k, v]) => { const [dow, hour] = k.split('|').map(Number); return { dow, hour, n: v } }),
    prev: {
      active: new Set(ev.filter((e) => e.day >= pfrom && e.day < from).map((e) => e.userId)).size,
      logins: logins.filter((l) => l.kind === 'login' && inPrev(l.at)).length,
      activities: logs.filter((l) => inPrev(l.at)).length,
      xp: logs.filter((l) => inPrev(l.at)).reduce((s, l) => s + (l.xp || 0), 0),
    },
  }
}

// Bitta foydalanuvchi tarixi (demo)
export function localTimeline(db, uid, limit = 200) {
  return [
    ...(db.logins || []).filter((l) => l.userId === uid).map((l) => ({ at: l.at, type: l.kind, device: l.device })),
    ...(db.logs || []).filter((l) => l.userId === uid).map((l) => ({ at: l.at, type: 'activity', activity: l.activity, topic: l.topic, xp: l.xp, accuracy: l.accuracy })),
    ...(db.examResults || []).filter((x) => x.userId === uid).map((x) => ({ at: x.at, type: 'exam', exam: x.exam, section: x.section, label: x.label, band: x.band, level: x.level })),
  ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, limit)
}

// Hodisa matni: "Mikro-dars · Past Simple · +18 XP"
export function describeEvent(e) {
  if (e.type === 'login') return { icon: 'door', tone: 'login', title: 'Tizimga kirdi', sub: DEVICE_LABEL[e.device] || '' }
  if (e.type === 'visit') return { icon: 'eye', tone: 'visit', title: 'Saytga qaytdi', sub: DEVICE_LABEL[e.device] || '' }
  if (e.type === 'exam') {
    const res = e.band != null ? `Band ${e.band}` : e.level ? e.level : ''
    return { icon: 'pen', tone: 'exam', title: `${String(e.exam || '').toUpperCase()} · ${e.section || ''}`, sub: [e.label, res].filter(Boolean).join(' · ') }
  }
  const acc = e.accuracy != null ? `${Math.round(e.accuracy * 100)}%` : ''
  return { icon: e.activity?.startsWith('duel') ? 'swords' : e.activity === 'vocab' ? 'cards' : e.activity?.startsWith('teach') ? 'chart' : 'book', tone: 'activity', title: activityLabel(e.activity), sub: [e.topic, acc, e.xp ? `+${e.xp} XP` : ''].filter(Boolean).join(' · ') }
}

// "5 daqiqa oldin", "kecha 14:20", "3-dek"
export function ago(at, now = new Date()) {
  if (!at) return '—'
  const d = new Date(at); const s = Math.max(0, (now - d) / 1000)
  if (s < 60) return 'hozirgina'
  if (s < 3600) return `${Math.floor(s / 60)} daqiqa oldin`
  const t = new Intl.DateTimeFormat('uz-UZ', { timeZone: 'Asia/Tashkent', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d)
  const today = dayOf(now); const day = dayOf(d)
  if (day === today) return `bugun ${t}`
  if (day === addDays(today, -1)) return `kecha ${t}`
  return `${shortDay(day)} ${t}`
}
const MONTHS = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek']
export const shortDay = (day) => `${+day.slice(8, 10)}-${MONTHS[+day.slice(5, 7) - 1]}`
export const WEEKDAYS = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya']

export function delta(cur, prev) {
  if (!prev) return cur ? null : 0
  return Math.round(((cur - prev) / prev) * 100)
}

export function toCsv(users, classes = []) {
  const cls = Object.fromEntries(classes.map((c) => [c.id, c.name]))
  const head = ['Ism', 'Login', 'Rol', 'Sinf', 'Guruh', 'Oxirgi faollik', 'Kirishlar', 'Faol kunlar', 'Faoliyatlar', 'Darslar', 'Imtihonlar', 'XP (davr)', 'Kvestlar', 'Jami XP']
  const esc = (v) => { const s = v == null ? '' : String(v); return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s }
  const rows = users.map((u) => [u.fullName, u.login, u.role, u.grade || '', cls[u.classId] || '', u.lastSeen || '', u.logins, u.activeDays, u.activities, u.lessons, u.exams, u.xp, u.quests, u.xpTotal])
  return '﻿' + [head, ...rows].map((r) => r.map(esc).join(';')).join('\n')
}
