import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { GAME_TEXT } from '../src/data/gameText.js'
import { WORDS } from '../src/data/wordOfDay.js'

const shape = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'object' ? shape(v) : typeof v === 'function' ? v.length : 'matn']))

test('uch tilda kalitlar va parametrlar bir xil', () => {
  assert.deepEqual(Object.keys(GAME_TEXT), ['en', 'ru', 'uz'])
  assert.deepEqual(shape(GAME_TEXT.ru), shape(GAME_TEXT.en))
  assert.deepEqual(shape(GAME_TEXT.uz), shape(GAME_TEXT.en))
})

test('sahifalar ishlatgan har bir kalit lug‘atda bor', () => {
  for (const [file, part] of [['pages/Landing.jsx', 'home'], ['pages/Stories.jsx', 'stories'], ['pages/VocabTests.jsx', 'vocab'], ['components/PublicLayout.jsx', 'nav'], ['components/NewsBell.jsx', 'news'], ['pages/Pick.jsx', 'pick'], ['pages/Wheel.jsx', 'wheel'], ['components/WheelCanvas.jsx', 'wheel']]) {
    const keys = [...readFileSync(new URL('../src/' + file, import.meta.url), 'utf8').matchAll(/\bL\.(\w+)/g)].map((m) => m[1])
    assert.ok(keys.length > 0, file)
    for (const k of keys) assert.ok(k in GAME_TEXT.en[part], `${file}: L.${k}`)
  }
})

test('kun so‘zi: har bir so‘zning o‘zbekcha va ruscha tarjimasi bor', () => {
  for (const w of WORDS) { assert.equal(w.length, 9, w[0]); assert.match(w[7], /[а-яё]/i, w[0]); assert.match(w[8], /[а-яё]/i, w[0]) }
})
