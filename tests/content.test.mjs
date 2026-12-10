import test from 'node:test'
import assert from 'node:assert/strict'
import { READING_TEST, LISTENING_TEST } from '../src/data/ieltsTest1.js'
import { READING, LISTENING, PLACEMENT, rawToBand, overallBand } from '../src/data/exams.js'

const norm = (s) => s.trim().toLowerCase().replace(/[.’'"]/g, '').replace(/\s+/g, ' ')
function checkQuestions(qs, where) {
  qs.forEach((q, i) => {
    const at = `${where} #${i + 1}`
    if (q.type === 'tfng') assert.ok(['TRUE', 'FALSE', 'NOT GIVEN'].includes(q.answer), at)
    else if (q.type === 'mcq') assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, at)
    else if (q.type === 'gap') { assert.ok(q.accept.length > 0, at); q.accept.forEach((a) => assert.equal(a, norm(a), `${at}: javob normallashgan bo‘lishi kerak`)) }
    else assert.fail(`${at}: noma’lum tur ${q.type}`)
    assert.ok(q.explain, `${at}: izoh yo‘q`)
  })
}

test('IELTS Practice Test 1: Reading 40, Listening 40 savol', () => {
  assert.equal(READING_TEST.reduce((n, p) => n + p.questions.length, 0), 40)
  assert.equal(LISTENING_TEST.reduce((n, p) => n + p.questions.length, 0), 40)
  READING_TEST.forEach((p) => checkQuestions(p.questions, p.title))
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
