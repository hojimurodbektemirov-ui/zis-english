import test from 'node:test'
import assert from 'node:assert/strict'
import { createMistakes, questionMistake, questionKey, wordMistake, cleanWord, sourceName } from '../src/lib/mistakes.js'

const mem = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) } }
const q = { type: 'mcq', text: 'Pick one', options: ['a', 'b'], answer: 1, explain: 'b is right', extra: 'big passage' }

test('mistakes: qayta xato tepaga chiqadi va hisobi oshadi, takror yozilmaydi', () => {
  const m = createMistakes(mem())
  m.add([wordMistake('Onions.', '/practice/movies'), questionMistake(q, 0, '/ielts')], 1)
  m.add([wordMistake('onions', '/spelling')], 2)
  const l = m.list()
  assert.equal(l.length, 2)
  assert.deepEqual([l[0].w, l[0].n, l[0].at, l[0].from], ['onions', 2, 2, '/spelling'])
  assert.equal(l[1].key, questionKey(q))
  assert.equal(l[1].q.extra, undefined) // faqat savolning o'zi saqlanadi
})

test('mistakes: to‘g‘ri ishlangani o‘chadi, buzilgan xotira bo‘sh ro‘yxat beradi', () => {
  const s = mem(), m = createMistakes(s)
  m.add([wordMistake('cat'), wordMistake('dog')])
  m.remove('w:cat')
  assert.deepEqual(m.list().map((x) => x.w), ['dog'])
  s.setItem('zis-mistakes', '{bad'); assert.deepEqual(m.list(), [])
  assert.equal(wordMistake('...'), null)
})

test('mistakes: so‘z tozalanadi, manba nomi yo‘ldan topiladi', () => {
  assert.equal(cleanWord("“There’s,"), "there's")
  assert.equal(sourceName('/practice/movies/shrek-onions'), 'Movie Dictation')
  assert.equal(sourceName('/ielts'), 'IELTS')
  assert.equal(sourceName('/practice/dictation/x'), 'Practice')
  assert.equal(sourceName('/zzz'), 'Mashq')
})
