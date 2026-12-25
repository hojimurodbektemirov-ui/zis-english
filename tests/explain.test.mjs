import test from 'node:test'
import assert from 'node:assert/strict'
import { explainMistake, evidenceOf, distance } from '../src/lib/explain.js'
import { READING_POOL } from '../src/lib/questionTypes.js'

const tf = (text, answer) => ({ type: 'tfng', text, answer, explain: '' })
const gap = (text, accept) => ({ type: 'gap', text, accept })
const lines = [['A', 'Most people believe habits form in 21 days. There is little evidence for this figure.'], ['B', 'In the study, the average time was 66 days, but it ranged widely.']]

test('explain: TRUE/FALSE/NOT GIVEN tuzog‘i o‘quvchi javobiga qarab', () => {
  assert.match(explainMistake(tf('x', 'FALSE'), 'NOT GIVEN').trap, /teskarisini/)
  assert.match(explainMistake(tf('x', 'NOT GIVEN'), 'FALSE').trap, /umuman aytmaydi/)
  assert.match(explainMistake(tf('x', 'TRUE'), 'FALSE').trap, /sinonim/)
  assert.match(explainMistake(tf('x', 'TRUE'), undefined).trap, /tanlanmagan/)
})

test('explain: bo‘sh joyda imlo, ko‘plik va bo‘sh javob ajratiladi', () => {
  const q = gap('The average was ___ days.', ['66', 'sixty-six'])
  assert.match(explainMistake(q, '').trap, /yozilmagan/)
  assert.match(explainMistake(gap('a ___', ['evidence']), 'evidance').trap, /Imlo/)
  assert.match(explainMistake(gap('a ___', ['habit']), 'habits').trap, /ko‘plik/)
  assert.equal(distance('kitten', 'sitting'), 3)
})

test('explain: dalil jumla matndan topiladi, matn bo‘lmasa yoki iqtibos bo‘lsa — yo‘q', () => {
  assert.equal(evidenceOf(gap('The average was ___ days.', ['66']), lines), 'In the study, the average time was 66 days, but it ranged widely.')
  assert.equal(evidenceOf(tf('There is strong evidence for the 21-day figure.', 'FALSE'), lines), 'There is little evidence for this figure.')
  assert.equal(evidenceOf(tf('x', 'FALSE'), null), null)
  assert.equal(evidenceOf({ ...tf('little evidence figure', 'TRUE'), explain: 'A: “little evidence”' }, lines), null)
})

test('explain: hamma Reading savoli uchun tushuntirish chiqadi, xatosiz', () => {
  for (const p of READING_POOL) for (const q of p.questions) {
    const wrong = q.type === 'gap' ? 'zzz' : q.type === 'mcq' ? (q.answer + 1) % q.options.length : q.answer === 'TRUE' ? 'FALSE' : 'TRUE'
    const x = explainMistake(q, wrong, p.paragraphs)
    assert.ok(x.trap && x.next, q.text)
  }
})
