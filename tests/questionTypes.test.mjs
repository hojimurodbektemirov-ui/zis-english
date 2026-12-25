import test from 'node:test'
import assert from 'node:assert/strict'
import { QTYPES, READING_POOL, passagesOf, typeCounts, typeOf } from '../src/lib/questionTypes.js'
import { sourceName } from '../src/lib/mistakes.js'

test('question types: har matn noyob id, matn va savollar bilan', () => {
  assert.equal(new Set(READING_POOL.map((p) => p.id)).size, READING_POOL.length)
  for (const p of READING_POOL) { assert.ok(p.paragraphs.length && p.questions.length, p.id); for (const [, t] of p.paragraphs) assert.ok(t, p.id) }
})

test('question types: har savol bitta ma’lum turga tushadi, hech biri yo‘qolmaydi', () => {
  const ids = new Set(QTYPES.map((t) => t.id))
  const all = READING_POOL.flatMap((p) => p.questions)
  for (const q of all) assert.ok(ids.has(typeOf(q)), q.text)
  const c = typeCounts()
  assert.equal(Object.values(c).reduce((s, x) => s + x.questions, 0), all.length)
  assert.ok(c.tfng.questions >= 20 && c.heading.questions >= 5 && c.ynng.questions >= 7)
})

test('question types: sarlavha savoli alohida tur, matnda faqat shu tur qoladi', () => {
  assert.equal(typeOf({ type: 'mcq', text: 'Which heading best fits paragraph A?' }), 'heading')
  assert.equal(typeOf({ type: 'mcq', text: 'What is for lunch?' }), 'mcq')
  for (const p of passagesOf('heading')) assert.ok(p.questions.every((q) => typeOf(q) === 'heading'))
  assert.equal(sourceName('/practice/types/tfng/t1-1'), 'Savol turi')
})
