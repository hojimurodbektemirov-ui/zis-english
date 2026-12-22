import test from 'node:test'
import assert from 'node:assert/strict'
import { CUE_CARDS } from '../src/data/ieltsCueCards.js'
import { reviewSpeaking } from '../src/lib/localAi.js'
import { MISSIONS, MISSION_WEEKS, missionStatus } from '../src/lib/ieltsMissions.js'
import { rawToBand, rawForBand, overallBand, bandsNeeded } from '../src/data/exams.js'

test('cue card: tuzilishi to‘g‘ri', () => {
  const ids = new Set()
  for (const c of CUE_CARDS) {
    assert.ok(!ids.has(c.id), 'takror id ' + c.id); ids.add(c.id)
    assert.equal(c.points.length, 4, c.id)
    assert.ok(c.part3.length >= 4, c.id)
    assert.ok(c.phrases.length >= 4, c.id)
    const n = c.model.split(/\s+/).length
    assert.ok(n >= 120 && n <= 200, `${c.id}: namuna ${n} so‘z`)
  }
  assert.ok(CUE_CARDS.length >= 10)
})

test('speaking: uzun va boy nutq qisqa nutqdan yuqori baholanadi', () => {
  const card = CUE_CARDS[0]
  const good = reviewSpeaking(card.model, 115, card, 0.9)
  const short = reviewSpeaking('I would like to visit Samarkand because it is a beautiful city and I like it very much it is good', 20, card, 0.9)
  assert.ok(good.overall > short.overall, `${good.overall} > ${short.overall}`)
  assert.ok(short.overall <= 5)
  assert.equal(good.criteria.length, 4)
  for (const c of good.criteria) assert.ok(c.score >= 3 && c.score <= 9 && c.score * 2 === Math.round(c.score * 2))
  assert.ok(good.overall >= 6, 'namuna javob kamida 6 olishi kerak: ' + good.overall)
  assert.ok(good.followups.length >= 4 && good.improved.length > 100)
  assert.ok(short.tips.some((t) => t.includes('2 daqiqa')))
})

test('speaking: to‘ldiruvchi so‘zlar va xatolar topiladi', () => {
  const r = reviewSpeaking('um so um I think um like the childs um was there and he have a dog um like you know '.repeat(4), 90, CUE_CARDS[1], 0.7)
  assert.ok(r.stats.fillers >= 4)
  assert.ok(r.mistakes.some((m) => m.good === 'children'))
  assert.ok(r.tips.some((t) => t.includes('To‘ldiruvchi')))
})

test('kalkulyator: teskari jadval va maqsad', () => {
  for (const b of [5, 6, 6.5, 7, 8]) {
    for (const s of ['listening', 'reading']) {
      const raw = rawForBand(b, s)
      assert.ok(rawToBand(raw, s) >= b, `${s} ${b}`)
      if (raw > 0) assert.ok(rawToBand(raw - 1, s) < b, `${s} ${b}: kamida`)
    }
  }
  assert.deepEqual(bandsNeeded(6.5, {}), { listening: 6.5, reading: 6.5, writing: 6.5, speaking: 6.5 })
  const n = bandsNeeded(7, { writing: 6 })
  assert.equal(overallBand([n.listening, n.reading, 6, n.speaking]), 7)
  assert.equal(overallBand([n.listening - 0.5, n.reading - 0.5, 6, n.speaking - 0.5]) < 7, true)
  assert.equal(bandsNeeded(9, { writing: 4, speaking: 4 }), null)
})

test('missiyalar: natijalardan avtomatik bajariladi', () => {
  assert.equal(MISSIONS.length, MISSION_WEEKS.length * 5)
  const now = Date.parse('2026-12-21T12:00:00Z')
  const at = '2026-12-20T10:00:00Z'
  const rows = [
    { section: 'reading', label: 'Reading — x', score: 4, maxScore: 5, at },
    { section: 'listening', label: 'Listening — Section 1', score: 2, maxScore: 4, at },
    { section: 'speaking', label: 'Cue Card — a', band: 6, details: { mode: 'cue', card: 'a' }, at },
    { section: 'speaking', label: 'Cue Card — a', band: 5, details: { mode: 'cue', card: 'a' }, at },
    { section: 'writing', label: 'Writing Task 2', band: 6, details: { task: 'Task 2' }, at },
    { section: 'reading', label: 'Mock Reading — Practice Test 1', score: 30, maxScore: 40, band: 7, at },
  ]
  const st = missionStatus(rows, { 'w1-format': true }, now)
  assert.equal(st.done['w1-reading'], true)
  assert.equal(st.done['w2-reading60'], true)
  assert.equal(st.done['w2-listening60'], false)
  assert.equal(st.done['w2-cue1'], true)
  assert.equal(st.done['w3-cue3'], false, 'bitta karta 2 marta — 3 ta turli emas')
  assert.equal(st.done['w3-t2-6'], true)
  assert.equal(st.done['w3-t1'], false)
  assert.equal(st.done['w4-mockR'], true)
  assert.equal(st.done['w4-mock65'], true)
  assert.equal(st.done['w4-all'], true)
  assert.equal(st.done['w1-format'], true)
  assert.deepEqual(st.unlocked, [true, true, false, false], '2-haftada faqat 2 ta bajarilgan — 3-hafta va undan keyingilari yopiq')
  const empty = missionStatus([], {}, now)
  assert.deepEqual(empty.unlocked, [true, false, false, false])
  assert.equal(empty.next.id, 'w1-format')
})
