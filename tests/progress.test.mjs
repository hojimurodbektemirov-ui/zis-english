import test from 'node:test'
import assert from 'node:assert/strict'
import * as P from '../src/lib/progress.js'

const at = (day, hour = 12) => new Date(Date.parse(day + 'T00:00:00+05:00') + hour * 3600e3).toISOString()

test('faollik: kunlar bo‘yicha XP, hafta lentasi va eng uzun zanjir', () => {
  const logs = [{ xp: 15, at: at('2026-12-14') }, { xp: 10, at: at('2026-12-14', 20) }, { xp: 30, at: at('2026-12-15') }, { xp: 5, at: at('2026-12-16') }, { xp: 40, at: at('2026-12-10') }]
  const m = P.xpByDay(logs)
  assert.equal(m['2026-12-14'], 25)
  const w = P.weekStrip(m, '2026-12-16') // chorshanba
  assert.deepEqual(w.map((d) => d.label), P.WEEKDAYS)
  assert.equal(w[0].day, '2026-12-14')
  assert.deepEqual(w.map((d) => d.kept), [true, true, false, false, false, false, false])
  assert.equal(w[2].today, true); assert.equal(w[3].future, true)
  const s = P.streakStats(m)
  assert.equal(s.longest, 2); assert.equal(s.activeDays, 4); assert.equal(s.bestDay, 40)
})

test('faollik xaritasi: 17 hafta × 7 kun, kelajak kunlari belgilanadi', () => {
  const cols = P.heatmap({ '2026-12-16': 130, '2026-12-15': 10 }, 17, '2026-12-16')
  assert.equal(cols.length, 17); assert.ok(cols.every((c) => c.length === 7))
  const last = cols[16]
  assert.equal(last[0].day, '2026-12-14')
  assert.equal(last[1].level, 1); assert.equal(last[2].level, 4); assert.equal(last[3].level, -1)
})

test('kunlik maqsad: faqat ruxsat etilgan qiymatlar', () => {
  assert.equal(P.getGoal('nobody'), 20) // localStorage yo'q — standart
  assert.deepEqual(P.GOALS.map((g) => g.xp), [20, 40, 70, 120])
})

test('yutuqlar: ko‘rsatkichlar va bosqichlar to‘g‘ri hisoblanadi', () => {
  const logs = [
    ...Array.from({ length: 12 }, (_, i) => ({ activity: 'lesson', accuracy: i < 6 ? 1 : 0.8, xp: 20, at: at('2026-12-1' + (i % 6), 7) })),
    { activity: 'duel_win', accuracy: 0.9, xp: 30, at: at('2026-12-12', 23) },
    { activity: 'mock', accuracy: 0.7, xp: 150, at: at('2026-12-12', 15) },
  ]
  const reviews = { a: { box: 3 }, b: { box: 5 }, c: { box: 1 } }
  const v = P.achievementValues({ user: { xp: 2500, streakCount: 1, leagueTier: 3 }, logs, reviews })
  assert.equal(v.lessons, 12); assert.equal(v.perfect, 6); assert.equal(v.duel, 1); assert.equal(v.exam, 1)
  assert.equal(v.words, 2); assert.equal(v.early, 12); assert.equal(v.night, 1)
  assert.ok(v.streak >= 6)
  const list = P.achievements(v)
  const get = (id) => list.find((a) => a.id === id)
  assert.equal(get('xp').tier, 2); assert.equal(get('xp').next, 10000)
  assert.equal(get('lessons').tier, 1); assert.equal(get('league').tier, 2)
  assert.equal(get('duel').tier, 0); assert.equal(get('duel').pct, 33)
  const maxed = P.achievements({ xp: 99999 }).find((a) => a.id === 'xp')
  assert.equal(maxed.done, true); assert.equal(maxed.pct, 100)
})

test('yutuqlar: yangi ochilganlar faqat oldingi holatga nisbatan', () => {
  const list = P.achievements({ xp: 2500, lessons: 10 })
  assert.deepEqual(P.newlyUnlocked(list, null), [])
  assert.deepEqual(P.newlyUnlocked(list, { xp: 1, lessons: 1 }).map((a) => a.id), ['xp'])
})

test('IELTS: ulushdan band, ko‘nikmalar o‘rtachasi va umumiy band', () => {
  assert.equal(P.bandFromShare(40, 40), 9)
  assert.equal(P.bandFromShare(30, 40), 7)
  assert.equal(P.bandFromShare(5, 10), 5.5)
  assert.equal(P.bandFromShare(0, 40), 0)
  const results = [
    { section: 'reading', score: 30, maxScore: 40, at: '2026-12-10' },
    { section: 'reading', band: 6, at: '2026-12-12' },
    { section: 'writing', band: 5.5, at: '2026-12-11' },
    { section: 'placement', level: 'B1', at: '2026-12-11' },
  ]
  const s = P.skillBands(results, [{ exam: 'ielts', listening: 6.5, reading: 6, writing: 5, speaking: 6, at: '2026-12-01' }, { exam: 'multilevel', listening: 60 }])
  assert.equal(s.reading, 6.5) // (6 + 7 + 6) / 3 = 6.33 → 6.5
  assert.equal(s.writing, 5.5) // (5.5 + 5) / 2 = 5.25 → 5.5
  assert.equal(s.listening, 6.5); assert.equal(s.speaking, 6)
  assert.equal(P.overallBand(s), 6)
  assert.equal(P.overallBand({ listening: 6, reading: null, writing: 5, speaking: 6 }), null)
  assert.equal(P.daysUntil('2027-01-01', '2026-12-16'), 16)
})
