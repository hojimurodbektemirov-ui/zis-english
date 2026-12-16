import test from 'node:test'
import assert from 'node:assert/strict'
import { parseEntries, slices, indexAt, randomUnit, spinPos, encodeWheel, decodeWheel, TAU } from '../src/lib/wheel.js'

test('ro‘yxat: bo‘sh qatorlar tashlanadi, "*3" vazn bo‘ladi', () => {
  assert.deepEqual(parseEntries('Ali\r\n\n  Barno *3 \nC*0\n5 * 5 = 25\n*'), [
    { name: 'Ali', w: 1, line: 0 }, { name: 'Barno', w: 3, line: 2 }, { name: 'C*0', w: 1, line: 3 }, { name: '5 * 5 = 25', w: 1, line: 4 }, { name: '*', w: 1, line: 5 }])
})
test('ko‘rsatkich ostidagi bo‘lak to‘g‘ri topiladi', () => {
  const sl = slices(parseEntries('A\nB\nC\nD'))
  assert.equal(indexAt(sl, 0), 0)
  assert.equal(indexAt(sl, -TAU * 0.3), 1)
  assert.equal(indexAt(sl, TAU * 5 + TAU * 0.1), 3)
  assert.equal(indexAt(slices(parseEntries('yolg‘iz')), 2), 0)
})
test('tanlov adolatli: 60 000 aylanishda ulush vaznga teng', () => {
  const e = parseEntries('A\nB\nC *2\nD'); const sl = slices(e); const n = [0, 0, 0, 0], N = 60000
  for (let i = 0; i < N; i++) n[indexAt(sl, 1.234 + TAU * (8 + randomUnit()))]++
  n.forEach((x, i) => assert.ok(Math.abs(x / N - e[i].w / 5) < 0.012, `${e[i].name}: ${x / N}`))
})
test('aylanish silliq: faqat oldinga, oxirida sekin', () => {
  assert.equal(spinPos(0), 0); assert.equal(spinPos(1), 1)
  for (let i = 1; i <= 100; i++) assert.ok(spinPos(i / 100) > spinPos((i - 1) / 100) || i === 100)
  assert.ok(Math.abs(spinPos(0.0799999) - spinPos(0.0800001)) < 1e-4)
  assert.ok(1 - spinPos(0.9) < 0.001)
})
test('havola: o‘zbekcha harf va emoji buzilmaydi, yaroqsiz havola rad etiladi', () => {
  const w = { title: '5-“A” sinf', text: 'O‘g‘iloy\nШаҳзод 🚀' }
  assert.deepEqual(decodeWheel(encodeWheel(w)), w)
  for (const bad of ['', '%%%', 'abcd', encodeWheel({ title: 1, text: 'a' }), encodeWheel({ title: 'x', text: ' ' })]) assert.equal(decodeWheel(bad), null)
})
