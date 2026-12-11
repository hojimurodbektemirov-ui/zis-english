import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as E from '../src/lib/engine.js'

const prof = (role, grade = null) => ({ id: role, role, grade, xp: 0, coins: 0, level: 0, streakCount: 0, streakLastDay: null, streakFreezes: 0, leagueTier: 1, badges: [] })
const at = new Date('2026-12-10T10:00:00+05:00')

test('XP yig‘adigan rollar: o‘quvchi, ustoz, admin — ota-ona yo‘q', () => {
  assert.equal(E.EARNS_XP('student'), true)
  assert.equal(E.EARNS_XP('teacher'), true)
  assert.equal(E.EARNS_XP('admin'), true)
  assert.equal(E.EARNS_XP('parent'), false)
  assert.equal(E.bandFor(prof('teacher')), 'staff')
  assert.equal(E.bandFor(prof('admin')), 'staff')
  assert.equal(E.bandFor(prof('student', 3)), 'kids')
  assert.equal(E.bandFor(prof('student', 9)), 'exam')
  assert.equal(E.learnGrade(prof('teacher')), 9)
  assert.equal(E.learnGrade(prof('student', 6)), 6)
})

test('ustoz dars va uy vazifasi uchun XP oladi, kvestlari bajarilsa bonus', () => {
  let r = E.award(prof('teacher'), null, { activity: 'lesson', accuracy: 1, ref: 'course-a1' }, at)
  assert.equal(r.result.ok, true)
  assert.equal(r.result.xp, 24)
  assert.equal(r.result.questsDone, false)
  r = E.award(r.profile, r.daily, { activity: 'teach_homework', ref: 'hw-1' }, at)
  assert.equal(r.result.ok, true)
  assert.equal(r.result.questsDone, true) // staff kvestlari: 1 dars + 1 uy vazifasi
  assert.equal(r.daily.counts.teach, 1)
  // kuniga 3 ta uy vazifasi XP beradi
  r = E.award(r.profile, r.daily, { activity: 'teach_homework', ref: 'hw-2' }, at)
  r = E.award(r.profile, r.daily, { activity: 'teach_homework', ref: 'hw-3' }, at)
  r = E.award(r.profile, r.daily, { activity: 'teach_homework', ref: 'hw-4' }, at)
  assert.equal(r.result.ok, false)
})

test('umumiy reyting: hamma birga, teng XP — teng o‘rin, o‘zim doim ko‘rinaman', () => {
  const users = [
    { id: 's1', name: 'Ali', role: 'student', grade: 7, xp: 120 },
    { id: 't1', name: 'Ustoz', role: 'teacher', xp: 120 },
    { id: 'a1', name: 'Admin', role: 'admin', xp: 300 },
    { id: 'p1', name: 'Ona', role: 'parent', xp: 999 },
    { id: 's2', name: 'Vali', role: 'student', grade: 9, xp: 5 },
  ]
  const all = E.rankBoard(users, { me: 's2' })
  assert.deepEqual(all.map((r) => [r.id, r.rank]), [['a1', 1], ['s1', 2], ['t1', 2], ['s2', 4]])
  assert.equal(all.find((r) => r.me).id, 's2')
  assert.deepEqual(E.rankBoard(users, { scope: 'staff' }).map((r) => r.id), ['a1', 't1'])
  assert.deepEqual(E.rankBoard(users, { scope: 'student' }).map((r) => r.id), ['s1', 's2'])
  const top1 = E.rankBoard(users, { limit: 1, me: 's2' })
  assert.deepEqual(top1.map((r) => r.id), ['a1', 's2'])
})

test('server migratsiyasi: ustoz faoliyatlari va reyting mijoz bilan mos', () => {
  const sql = readFileSync(new URL('../supabase/migrations/0008_staff_xp.sql', import.meta.url), 'utf8')
  for (const [k, a] of Object.entries(E.ACTIVITIES)) {
    const lim = a.limit >= 1e6 ? 1000000 : a.limit
    assert.match(sql, new RegExp(`\\('${k}',\\s*${a.xp},\\s*${a.coins},\\s*${lim}\\)`), k)
  }
  assert.match(sql, /when 'staff' then '\{"lesson":1,"teach":1\}'/)
  assert.match(sql, /create or replace function public\.leaderboard/)
  assert.match(sql, /revoke execute on function public\._award_core/)
  assert.doesNotMatch(sql, /v_msgs \|\| '[^']*'\s*;/) // text[] || 'matn' xatosi qaytmasin
})
