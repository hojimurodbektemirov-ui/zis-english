import test from 'node:test'
import assert from 'node:assert/strict'
import { READING_TEST, LISTENING_TEST } from '../src/data/ieltsTest1.js'
import { READING_TEST_2 } from '../src/data/ieltsTest2.js'
import { READING, LISTENING } from '../src/data/exams.js'
import { MOCK_PASSAGES } from '../src/data/mockBank.js'
import { TAKEAWAY } from '../src/data/takeaway.js'
import { matches, takeawayRows, toWord, isSynonym, usedIn } from '../src/lib/takeaway.js'

const sources = [
  ...[...READING_TEST, ...READING_TEST_2, READING].map((p) => [p.title, p.questions, p.paragraphs]),
  ...[...LISTENING_TEST, LISTENING].map((s) => [s.title, s.questions, s.script]),
  ...MOCK_PASSAGES.map((p) => [p.title, p.qs, [['', p.text]]]),
]

test('takeaway: har matnda juftliklar bor, ikkala ibora ham manbada uchraydi', () => {
  assert.deepEqual(Object.keys(TAKEAWAY).sort(), sources.map(([t]) => t).sort())
  for (const [title, qs, lines] of sources) for (const r of takeawayRows(TAKEAWAY[title], qs, lines)) {
    assert.ok(r.n >= 0, `${title}: savolda yo‘q — ${r.q}`)
    assert.ok(r.line >= 0, `${title}: matnda yo‘q — ${r.t}`)
    assert.ok(matches(r.t, r.t, r.q), `${title}: to‘g‘ri javob qabul qilinmadi — ${r.t}`)
    assert.ok(!matches(r.q, r.t, r.q), `${title}: savol iborasi javob sifatida o‘tib ketdi — ${r.q}`)
    const w = toWord(r); assert.ok(w.en.length <= 60, r.t); assert.ok(w.uz.length <= 200 && w.def.length <= 500)
  }
})

test('takeaway: javob tekshiruvi va Writing’da ishlatilganini aniqlash', () => {
  assert.ok(matches('significant number of individuals', 'a significant number of individuals', 'many people'))
  assert.ok(!matches('number', 'a significant number of individuals', 'many people'))
  assert.ok(!matches('', 'acts as', 'works as'))
  assert.ok(!matches('x '.repeat(30) + 'acts as', 'acts as', 'works as')) // butun gapni ko'chirish
  assert.ok(isSynonym({ def: '= works as' }) && !isSynonym({ def: '≠ large' }) && !isSynonym({}))
  assert.ok(usedIn('The soil acts as insulation.', 'acts as') && !usedIn('It reacts as well', 'acts as'))
})
