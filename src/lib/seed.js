// Demo (oflayn) rejim uchun boshlang'ich ma'lumotlar. Supabase rejimida ishlatilmaydi.
// Demo hisoblar faqat shu brauzerdagi localStorage da yashaydi.
import { dayOf, addDays, weekStart, levelForXp } from './engine.js'
import { TOPIC_LIST } from '../data/content.js'

export const DEMO_PASSWORD = 'demo1234'

export const DEMO_ACCOUNTS = [
  { email: 'admin@zis.local', role: 'admin', label: 'Admin' },
  { email: 'teacher@zis.local', role: 'teacher', label: 'O‘qituvchi' },
  { email: 'kids@zis.local', role: 'student', label: 'O‘quvchi · 3-sinf' },
  { email: 'student@zis.local', role: 'student', label: 'O‘quvchi · 7-sinf' },
  { email: 'exam@zis.local', role: 'student', label: 'O‘quvchi · 10-sinf' },
  { email: 'parent@zis.local', role: 'parent', label: 'Ota-ona' },
]

const NAMES = ['Aziz', 'Dilnoza', 'Jahongir', 'Kamola', 'Muhammad', 'Nigora', 'Rustam', 'Shahzoda', 'Bobur', 'Gulnoza', 'Islom', 'Lobar', 'Odil', 'Sabina', 'Temur', 'Zarina', 'Akmal', 'Feruza']

function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647 }

function profile(id, email, name, role, grade, classId, extra = {}) {
  return { id, email, password: DEMO_PASSWORD, fullName: name, role, grade, classId, xp: 0, coins: 0, level: 0, streakCount: 0, streakLastDay: null, streakFreezes: 0, streakBrokenOn: null, streakLost: 0, streakRepairMonth: null, xp2Until: null, leagueTier: 1, frame: 'none', badges: [], weekKey: null, weekXp: 0, parentCode: Math.random().toString(36).slice(2, 10).toUpperCase(), createdAt: new Date().toISOString(), ...extra }
}

export function buildSeed() {
  const today = dayOf()
  const classes = [
    { id: 'c7a', name: '7-A', grade: 7, teacherId: 'u-teacher', joinCode: 'SEVENA' },
    { id: 'c7b', name: '7-B', grade: 7, teacherId: 'u-teacher', joinCode: 'SEVENB' },
    { id: 'c3a', name: '3-A', grade: 3, teacherId: 'u-teacher', joinCode: 'THREEA' },
    { id: 'c10a', name: '10-A', grade: 10, teacherId: 'u-teacher', joinCode: 'TENAAA' },
  ]
  const users = [
    profile('u-admin', 'admin@zis.local', 'Platforma admini', 'admin', null, null),
    profile('u-teacher', 'teacher@zis.local', 'Ingliz tili o‘qituvchisi', 'teacher', null, null),
    profile('u-kids', 'kids@zis.local', 'Madina (3-sinf)', 'student', 3, 'c3a', { coins: 120 }),
    profile('u-student', 'student@zis.local', 'Sardor (7-sinf)', 'student', 7, 'c7a', { coins: 240, streakCount: 4, streakLastDay: addDays(today, -1), leagueTier: 2 }),
    profile('u-exam', 'exam@zis.local', 'Malika (10-sinf)', 'student', 10, 'c10a', { coins: 410, streakCount: 12, streakLastDay: addDays(today, -1), streakFreezes: 1, leagueTier: 3 }),
    profile('u-parent', 'parent@zis.local', 'Sardorning ota-onasi', 'parent', null, null),
  ]
  const logs = []
  const r = rng(42)
  // Sinfdoshlar va 14 kunlik faollik tarixi (o'qituvchi jadvali va liga uchun)
  const classmates = []
  NAMES.forEach((n, i) => {
    const cls = classes[i % 3 === 2 ? 1 : 0]
    const u = profile('u-s' + i, `s${i}@zis.local`, n, 'student', cls.grade, cls.id, { leagueTier: 1 + (i % 3) })
    classmates.push(u)
  })
  for (const u of [...classmates, users[2], users[3], users[4]]) {
    const skill = 0.35 + r() * 0.6
    for (let d = 13; d >= 0; d--) {
      if (r() < 0.25) continue
      const day = addDays(today, -d)
      const n = 1 + Math.floor(r() * 3)
      for (let k = 0; k < n; k++) {
        const topic = TOPIC_LIST[Math.floor(r() * TOPIC_LIST.length)]
        const acc = Math.max(0.1, Math.min(1, skill + (r() - 0.5) * 0.35 - (topic === 'Past Simple' ? 0.15 : 0)))
        const xp = Math.round(20 * (acc >= 1 ? 1.2 : acc))
        logs.push({ id: crypto.randomUUID(), userId: u.id, activity: 'lesson', topic, accuracy: +acc.toFixed(2), xp, coins: 5, at: new Date(day + 'T' + String(8 + ((d * 5 + k * 3 + u.id.length * 7 + (u.id.charCodeAt(u.id.length - 1) || 0)) % 13)).padStart(2, '0') + ':' + String(k * 17 % 60).padStart(2, '0') + ':00+05:00').toISOString() })
        u.xp += xp
        if (weekStart(day) === weekStart(today)) { u.weekXp = (u.weekXp || 0) + xp; u.weekKey = weekStart(today) }
      }
    }
    u.level = levelForXp(u.xp)
  }
  users.push(...classmates)
  // Kirishlar jurnali (Statistika sahifasi uchun): faol kunlari ertalab yoki kechqurun kirgan
  const logins = []
  const devs = ['phone', 'phone', 'desktop', 'tablet']
  const seen = new Set()
  for (const l of logs) {
    const k = l.userId + l.at.slice(0, 10); if (seen.has(k)) continue; seen.add(k)
    const at = new Date(new Date(l.at).getTime() - (10 + Math.floor(r() * 50)) * 60e3).toISOString()
    logins.push({ id: crypto.randomUUID(), userId: l.userId, kind: r() < 0.4 ? 'login' : 'visit', device: devs[Math.floor(r() * devs.length)], at })
  }
  const links = [{ parentId: 'u-parent', studentId: 'u-student' }]
  const mocks = [
    { id: 'm1', userId: 'u-exam', exam: 'ielts', listening: 6, reading: 6.5, writing: 5, speaking: 5.5, overall: 6, at: addDays(today, -21) + 'T10:00:00Z' },
    { id: 'm2', userId: 'u-exam', exam: 'ielts', listening: 6.5, reading: 7, writing: 5.5, speaking: 6, overall: 6.5, at: addDays(today, -7) + 'T10:00:00Z' },
  ]
  return { version: 1, users, classes, links, logs, logins, daily: {}, reviews: {}, purchases: [], homework: [
    { id: 'h1', classId: 'c7a', title: 'Unit 2 · This is my day — so‘zlar', topic: 'Vocabulary', due: addDays(today, 1), auto: false, createdBy: 'u-teacher', createdAt: new Date().toISOString() },
  ], submissions: [], mocks, aiReviews: [], words: {} }
}
