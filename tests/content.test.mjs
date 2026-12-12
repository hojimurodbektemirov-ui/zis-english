import test from 'node:test'
import assert from 'node:assert/strict'
import { READING_TEST, LISTENING_TEST } from '../src/data/ieltsTest1.js'
import { READING_TEST_2 } from '../src/data/ieltsTest2.js'
import { READING, LISTENING, PLACEMENT, rawToBand, overallBand } from '../src/data/exams.js'

const norm = (s) => s.trim().toLowerCase().replace(/[.’'"]/g, '').replace(/\s+/g, ' ')
function checkQuestions(qs, where) {
  qs.forEach((q, i) => {
    const at = `${where} #${i + 1}`
    if (q.type === 'tfng') assert.ok(['TRUE', 'FALSE', 'NOT GIVEN'].includes(q.answer), at)
    else if (q.type === 'ynng') assert.ok(['YES', 'NO', 'NOT GIVEN'].includes(q.answer), at)
    else if (q.type === 'mcq') assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, at)
    else if (q.type === 'gap') { assert.ok(q.accept.length > 0, at); q.accept.forEach((a) => assert.equal(a, norm(a), `${at}: javob normallashgan bo‘lishi kerak`)) }
    else assert.fail(`${at}: noma’lum tur ${q.type}`)
    assert.ok(q.explain, `${at}: izoh yo‘q`)
  })
}

test('IELTS Practice Test 1: Reading 40, Listening 40 savol', () => {
  assert.equal(READING_TEST.reduce((n, p) => n + p.questions.length, 0), 40)
  assert.equal(READING_TEST_2.reduce((n, p) => n + p.questions.length, 0), 40)
  // izohdagi “iqtibos” matnda aynan bo‘lishi va 8 tadan ortiq variant bo‘lmasligi kerak
  for (const p of READING_TEST_2) for (const q of p.questions) {
    const text = p.paragraphs.map(([, t]) => t).join(' ')
    for (const [, quote] of q.explain.matchAll(/“([^”]+)”/g)) for (const bit of quote.split('…')) assert.ok(text.includes(bit.trim()), `${p.title}: matnda yo‘q — ${bit}`)
  }
  for (const p of [...READING_TEST, ...READING_TEST_2]) {
    const n = p.paragraphs.map(([, t]) => t).join(' ').split(/\s+/).length
    assert.ok(n >= 700 && n <= 950, `${p.title}: ${n} so‘z — IELTS matni 700–950 so‘z bo‘lishi kerak`)
  }
  for (const p of [...READING_TEST, ...READING_TEST_2]) p.questions.forEach((q) => assert.ok(!q.options || q.options.length <= 8, q.text))
  assert.equal(LISTENING_TEST.reduce((n, p) => n + p.questions.length, 0), 40)
  ;[...READING_TEST, ...READING_TEST_2].forEach((p) => checkQuestions(p.questions, p.title))
  LISTENING_TEST.forEach((s) => { checkQuestions(s.questions, s.title); s.script.forEach(([w]) => assert.ok(s.names[w], `${s.title}: ${w} nomi yo‘q`)) })
  checkQuestions(READING.questions, 'practice reading')
  checkQuestions(LISTENING.questions, 'practice listening')
})

test('Band jadvali va umumiy band', () => {
  assert.equal(rawToBand(40, 'reading'), 9)
  assert.equal(rawToBand(30, 'listening'), 7)
  assert.equal(rawToBand(0, 'reading'), 0)
  assert.equal(overallBand([6.5, 6.5, 5, 7]), 6.5) // 6.25 → 6.5
  assert.equal(overallBand([6, 6, 6, 6.5]), 6) // 6.125 → 6
  assert.equal(overallBand([7, 7, 7, 6.5]), 7) // 6.875 → 7
})

test('CEFR daraja testi: 24 savol, to‘g‘ri javob variantlar ichida', () => {
  assert.equal(PLACEMENT.length, 24)
  PLACEMENT.forEach((q) => assert.ok(q.options.includes(q.answer)))
})

import { PRIMARY, lessonPlans, KIDS_UNITS } from '../src/data/primary/index.js'

test('1–4-sinf o‘quv dasturi: unitlar to‘liq va to‘g‘ri', () => {
  const ids = new Set()
  for (const g of [1, 2, 3, 4]) {
    const G = PRIMARY[g]
    assert.equal(G.week.length, 7, `${g}-sinf: haftada 7 dars`)
    const content = G.units.filter((u) => !u.review)
    assert.equal(content.length, g === 1 ? 7 : 10, `${g}-sinf unitlar soni`)
    for (const u of G.units) {
      assert.ok(!ids.has(u.id), `takroriy id ${u.id}`); ids.add(u.id)
      assert.ok(u.weeks.length >= 1)
      if (u.review) { assert.ok(u.sources.length >= 2, `${u.id}: manbalar`); continue }
      assert.ok(u.words.length >= 6 && u.words.every((w) => w.en && w.uz && w.pic), `${u.id}: so‘zlar`)
      assert.equal(new Set(u.words.map((w) => w.pic)).size, u.words.length, `${u.id}: rasmlar takrorlanmasin`)
      assert.ok(u.grammar.length >= 1 && u.grammar.every((x) => x.t && x.uz && x.ex.length))
      u.quiz.forEach(([p, o, a], k) => { assert.ok(p.includes('___'), `${u.id} quiz ${k}`); assert.ok(a >= 0 && a < o.length) })
      u.story.q.forEach(([q, o, a]) => assert.ok(a >= 0 && a < o.length, `${u.id}: ${q}`))
      assert.ok(u.order.length >= 3 && u.order.every((s) => s.split(' ').length >= 3), `${u.id}: gap tuzish`)
      assert.ok(u.chant.length >= 4 && u.story.text.length >= 5 && u.project)
    }
  }
  assert.equal(KIDS_UNITS.length, 37)
})

test('Dars ishlanmalari: har hafta 7 dars, har dars 45 daqiqa', () => {
  let weeks = 0
  for (const g of [1, 2, 3, 4]) for (const u of PRIMARY[g].units) {
    const plans = lessonPlans(g, u.id)
    assert.equal(plans.length, u.weeks.length)
    for (const p of plans) {
      weeks++
      assert.equal(p.lessons.length, 7)
      p.lessons.forEach((l) => {
        assert.equal(l.stages.reduce((a, s) => a + s.min, 0), 45, `${u.id} ${p.week} ${l.n}-dars`)
        assert.ok(l.aims.length && l.materials.length && l.hw && l.assess)
      })
    }
  }
  assert.equal(weeks, 16 + 34 * 3) // 1-sinf: 16 hafta (dek–mart), 2–4-sinf: 34 haftadan
})
