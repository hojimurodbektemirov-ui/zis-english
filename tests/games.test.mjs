import test from 'node:test'
import assert from 'node:assert/strict'
import { lessonSentences, practiceSentences, availableGames, tiles, builderCorrect, compareWords, comboPoints, starsFor, leitner, reviewOrder, blitzPool, BOX_DAYS } from '../src/lib/lessonGames.js'
import { IELTS_COURSE } from '../src/data/course/ielts.js'
import { CEFR_COURSE } from '../src/data/course/cefr.js'

const all = [IELTS_COURSE, CEFR_COURSE].flatMap((c) => c.modules.flatMap((m) => m.lessons))

test('o‘yinlar: har bir darsda kamida bitta o‘yin, ko‘pchiligida 3+', () => {
  const counts = all.map((l) => availableGames(l, { canListen: true, canSpeak: true }).length)
  assert.ok(counts.every((n) => n >= 1))
  assert.ok(counts.filter((n) => n >= 3).length / counts.length > 0.9)
})

test('o‘yinlar: gaplar inglizcha, 4–12 so‘z, javob joyiga qo‘yilgan', () => {
  for (const l of all) for (const s of lessonSentences(l)) {
    const n = s.split(/\s+/).length
    assert.ok(n >= 4 && n <= 12 && !s.includes('___') && !/‘/.test(s), `${l.id}: ${s}`)
  }
  const b1 = CEFR_COURSE.modules[2].lessons[0]
  assert.ok(practiceSentences(b1).includes('We went to Khiva last summer.'))
})

test('gap tuzish: aralashtiriladi va tekshiruv tinish belgilariga qaramaydi', () => {
  const s = 'She is from Tashkent.'
  const t = tiles(s, () => 0)
  assert.notEqual(t.join(' '), s)
  assert.deepEqual([...t].sort(), s.split(' ').sort())
  assert.ok(builderCorrect(['She', 'is', 'from', 'Tashkent.'], s))
  assert.ok(!builderCorrect(['is', 'She', 'from', 'Tashkent.'], s))
})

test('diktant: so‘zma-so‘z baho', () => {
  assert.equal(compareWords('she is from tashkent', 'She is from Tashkent.').pct, 100)
  const r = compareWords('She from Tashkent', 'She is from Tashkent.')
  assert.equal(r.pct, 75)
  assert.deepEqual(r.marks.map((m) => m.ok), [true, false, true, true])
  assert.equal(compareWords("He isn't at home", 'He isn’t at home.').pct, 100)
})

test('tezkor raund: kombo va yulduzlar', () => {
  assert.deepEqual([0, 2, 3, 6, 9, 20].map(comboPoints), [10, 10, 20, 30, 40, 40])
  assert.deepEqual([95, 75, 50, 10].map(starsFor), [3, 2, 1, 0])
  const pool = blitzPool(IELTS_COURSE.modules[2].lessons[1])
  assert.ok(pool.length >= 5 && pool.every((q) => q.answer >= 0 && q.answer < q.options.length))
})

test('Leitner: to‘g‘ri — keyingi quti, xato — 1-quti; muddati kelganlar oldin', () => {
  const now = 1_000_000
  let c = leitner(undefined, true, now); assert.equal(c.box, 1)
  c = leitner(c, true, now); assert.equal(c.box, 2); assert.equal(c.due, now + BOX_DAYS[2] * 86400000)
  c = leitner(c, false, now); assert.equal(c.box, 1)
  const deck = { a: { box: 3, due: now + 1e9 }, b: { box: 2, due: now - 1 } }
  assert.deepEqual(reviewOrder(['a', 'b', 'c'], deck, now), ['c', 'b', 'a'])
})
