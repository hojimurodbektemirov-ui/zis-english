import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as S from '../src/lib/stats.js'
import { dayOf, addDays } from '../src/lib/engine.js'

const now = new Date('2026-12-11T10:00:00+05:00')
const today = dayOf(now)
const at = (d, h) => new Date(`${addDays(today, -d)}T${String(h).padStart(2, '0')}:15:00+05:00`).toISOString()
const db = {
  users: [
    { id: 'a', fullName: 'Ali', role: 'student', grade: 7, xp: 500, email: 'ali@zis.local' },
    { id: 'b', fullName: 'Bek', role: 'student', grade: 3, xp: 0, email: 'bek@zis.local' },
    { id: 't', fullName: 'Ustoz', role: 'teacher', xp: 40, email: 't@zis.local' },
  ],
  logs: [
    { userId: 'a', activity: 'lesson', topic: 'Past Simple', xp: 20, accuracy: 1, at: at(0, 9) },
    { userId: 'a', activity: 'vocab', xp: 15, accuracy: 0.8, at: at(1, 18) },
    { userId: 't', activity: 'lesson', xp: 24, at: at(10, 12) }, // oldingi davr (7 kun)
  ],
  logins: [
    { userId: 'a', kind: 'login', device: 'phone', at: at(0, 8) },
    { userId: 'b', kind: 'visit', device: 'desktop', at: at(3, 20) },
  ],
  examResults: [{ userId: 'a', exam: 'ielts', section: 'reading', label: 'Test 1', band: 6.5, at: at(2, 15) }],
  daily: {},
}

test('statistika: demo bazadan kunlar, faollar va oldingi davr hisoblanadi', () => {
  const s = S.fromServer(S.buildLocal(db, 7, now))
  assert.equal(s.days.length, 7)
  assert.equal(s.to, today)
  assert.equal(s.totals.active, 2) // a va b; ustoz faqat oldingi davrda
  assert.equal(s.totals.logins, 1)
  assert.equal(s.totals.activities, 2)
  assert.equal(s.totals.xp, 35)
  assert.equal(s.totals.exams, 1)
  assert.equal(s.prev.active, 1)
  assert.equal(s.prev.activities, 1)
  const a = s.users.find((u) => u.id === 'a')
  assert.equal(a.activeDays, 3)
  assert.equal(a.lessons, 1)
  assert.equal(a.spark.length, 7)
  assert.equal(a.spark[6], 20)
  assert.equal(a.lastSeen, at(0, 9))
  assert.equal(s.days[6].active, 1)
  assert.equal(s.heat.flat().reduce((x, y) => x + y, 0), 5) // har (odam, kun, soat) bir marta
  assert.equal(s.heat[S.dowHour(now).dow][8], 1)
  assert.deepEqual(s.byActivity.map((x) => x.activity), ['lesson', 'vocab', 'exam'])
  assert.equal(s.recent[0].type, 'activity')
  assert.equal(s.byDevice.length, 2) // telefon (a) va kompyuter (b)
})

test('statistika: server javobi (snake_case) bir xil shaklga keladi', () => {
  const s = S.fromServer({ from: '2026-12-05', to: '2026-12-11', days_n: 7, days: [{ day: '2026-12-11', active: '3', logins: 2, activities: 5, xp: 100 }],
    by_activity: [{ activity: 'lesson', n: 5, xp: 100 }], by_device: [{ device: 'phone', n: 2 }], heat: [{ dow: 0, hour: 9, n: 2 }],
    prev: { active: 1, logins: 1, activities: 2, xp: 50 }, users: [{ id: 'x', full_name: 'X', role: 'student', active_days: 1, xp: 100, spark: [0, 100] }], recent: [] })
  assert.equal(s.days[0].active, 3)
  assert.equal(s.heat[0][9], 2)
  assert.equal(s.byDevice[0].label, 'Telefon')
  assert.equal(s.users[0].fullName, 'X')
  assert.equal(s.totals.active, 1)
  assert.equal(S.delta(150, 100), 50)
  assert.equal(S.delta(5, 0), null)
})

test('qurilma, vaqt yozuvlari va CSV', () => {
  assert.equal(S.deviceOf('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) Mobile'), 'phone')
  assert.equal(S.deviceOf('Mozilla/5.0 (iPad; CPU OS 17_0)'), 'tablet')
  assert.equal(S.deviceOf('Mozilla/5.0 (Windows NT 10.0; Win64; x64)'), 'desktop')
  assert.equal(S.ago(new Date(now - 5 * 60e3), now), '5 daqiqa oldin')
  assert.equal(S.shortDay('2026-12-03'), '3-dek')
  const csv = S.toCsv([{ fullName: 'Ali; Valiyev', login: 'ali', role: 'student', grade: 7, logins: 1, activeDays: 2, activities: 3, lessons: 1, exams: 0, xp: 20, quests: 0, xpTotal: 500 }])
  assert.match(csv, /"Ali; Valiyev";ali/)
})

test('SQL: 0011 repair_and_update.sql ichida, admin tekshiruvi bor', () => {
  const sql = readFileSync('supabase/repair_and_update.sql', 'utf8')
  assert.match(sql, /0011_stats\.sql/)
  assert.ok(sql.indexOf('0011_stats.sql') < sql.lastIndexOf('commit;'))
  const m = readFileSync('supabase/migrations/0011_stats.sql', 'utf8')
  assert.equal((m.match(/my_role\(\), ''\) <> 'admin'/g) || []).length, 2)
  assert.match(m, /function public\.log_visit/)
})
