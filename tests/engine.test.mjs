import test from 'node:test'
import assert from 'node:assert/strict'
import * as E from '../src/lib/engine.js'

const base = () => ({ id: 'u1', grade: 6, xp: 0, coins: 0, level: 0, streakCount: 0, streakLastDay: null, streakFreezes: 0, leagueTier: 1, badges: [] })
const at = (s) => new Date(s + 'T10:00:00+05:00')

test('daraja formulasi spetsifikatsiyaga mos', () => {
  assert.equal(E.xpForLevel(1), 100)
  assert.equal(E.xpForLevel(5), 1118)
  assert.equal(E.xpForLevel(10), 3162)
  assert.equal(E.xpForLevel(25), 12500)
  assert.equal(E.xpForLevel(50), 35355)
  assert.equal(E.levelForXp(99), 0)
  assert.equal(E.levelForXp(100), 1)
  assert.equal(E.levelForXp(1118), 5)
})

test('XP formulasi: aniqlik, 100% bonus, streak, takror', () => {
  let r = E.award(base(), null, { activity: 'lesson', accuracy: 0.8, ref: 'L1' }, at('2026-12-10'))
  assert.equal(r.result.xp, 16) // 20 × 0.8
  r = E.award(base(), null, { activity: 'lesson', accuracy: 1, ref: 'L1' }, at('2026-12-10'))
  assert.equal(r.result.xp, 24) // 20 × 1.2
  const p = { ...base(), streakCount: 12, streakLastDay: '2026-12-10' }
  r = E.award(p, null, { activity: 'lesson', accuracy: 1, ref: 'L1' }, at('2026-12-10'))
  assert.equal(r.result.xp, 36) // 20 × 1.2 × 1.5 (maks)
  const r2 = E.award(r.profile, r.daily, { activity: 'lesson', accuracy: 1, ref: 'L1' }, at('2026-12-10'))
  assert.equal(r2.result.xp, 18) // 2-marta × 0.5
  const r3 = E.award(r2.profile, r2.daily, { activity: 'lesson', accuracy: 1, ref: 'L1' }, at('2026-12-10'))
  assert.equal(r3.result.xp, 4) // 3-marta × 0.1
})

test('kunlik limit va tanga soft cap (150)', () => {
  let p = base(), d = null
  for (let i = 0; i < 5; i++) ({ profile: p, daily: d } = E.award(p, d, { activity: 'vocab', ref: 'v' + i }, at('2026-12-10')))
  const r = E.award(p, d, { activity: 'vocab', ref: 'v9' }, at('2026-12-10'))
  assert.equal(r.result.ok, false)
  d = { ...E.newDaily('2026-12-10'), coins: 148 }
  const c = E.award(base(), d, { activity: 'lesson', ref: 'x' }, at('2026-12-10'))
  assert.equal(c.daily.coins, 150)
})

test('streak: 20 XP dan keyin oshadi, freeze bo‘shliqni yopadi, aks holda uziladi', () => {
  let p = { ...base(), streakCount: 6, streakLastDay: '2026-12-09' }
  let r = E.award(p, null, { activity: 'lesson', ref: 'a' }, at('2026-12-10'))
  assert.equal(r.profile.streakCount, 7)
  assert.ok(r.result.messages.some((m) => m.includes('7 kunlik')))
  p = { ...base(), streakCount: 5, streakLastDay: '2026-12-07', streakFreezes: 2 }
  assert.equal(E.syncStreak(p, '2026-12-10').streakCount, 5)
  assert.equal(E.syncStreak(p, '2026-12-10').streakFreezes, 0)
  p = { ...base(), streakCount: 5, streakLastDay: '2026-12-06', streakFreezes: 2 }
  assert.equal(E.syncStreak(p, '2026-12-10').streakCount, 0)
})

test('do‘kon cheklovlari', () => {
  const p = { ...base(), coins: 1000, streakFreezes: 2 }
  assert.equal(E.buy(p, [], 'freeze').error, 'Maksimal 2 ta Freeze saqlash mumkin')
  const b = E.buy({ ...p, streakFreezes: 0 }, [], 'hw_coupon')
  assert.equal(b.purchase.status, 'pending')
  assert.equal(E.buy(p, [b.purchase], 'hw_coupon').error, 'Oyiga 1 marta')
})

test('liga zonalari jadvalga mos', () => {
  assert.equal(E.zoneOf(1, 10), 'up'); assert.equal(E.zoneOf(1, 30), 'stay')
  assert.equal(E.zoneOf(2, 8), 'up'); assert.equal(E.zoneOf(2, 26), 'down')
  assert.equal(E.zoneOf(3, 24), 'stay'); assert.equal(E.zoneOf(3, 25), 'down')
  assert.equal(E.zoneOf(4, 24), 'down'); assert.equal(E.zoneOf(5, 1), 'stay'); assert.equal(E.zoneOf(5, 26), 'down')
})
