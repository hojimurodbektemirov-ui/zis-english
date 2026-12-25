import test from 'node:test'
import assert from 'node:assert/strict'
import { isLetter, sameChar, skipToLetter, wordAt, accuracy } from '../src/lib/movies.js'
import { MOVIE_SCENES } from '../src/data/movies.js'

test('movies: har sahna to‘liq — noyob id, video id, vaqt oralig‘i va gap', () => {
  assert.equal(new Set(MOVIE_SCENES.map((s) => s.id)).size, MOVIE_SCENES.length)
  for (const s of MOVIE_SCENES) {
    assert.match(s.v, /^[\w-]{11}$/, s.id)
    assert.ok(s.e > s.s && s.e - s.s < 10, s.id)
    assert.match(s.level, /^(A1|A2|B1|B2|C1)$/, s.id)
    assert.ok(s.t.trim() === s.t && !/\s\s/.test(s.t), s.id)
  }
})

test('movies: probel va tinish belgisi o‘tkaziladi, apostrof ham yoziladi', () => {
  const t = "Hi, it's me."
  assert.equal(skipToLetter(t, 2), 4)
  assert.equal(skipToLetter(t, 11), 12)
  assert.ok(isLetter("'") && !isLetter(','))
  assert.ok(sameChar("'", '’') && sameChar('H', 'h') && !sameChar('a', 'b'))
  assert.equal(wordAt(t, 6), "it's")
})

test('movies: aniqlik xato va yordam bilan kamayadi, manfiy bo‘lmaydi', () => {
  assert.equal(accuracy('Ogres are like onions.', 0, 0), 100)
  assert.equal(accuracy('Ogres are like onions.', 2, 1), 83)
  assert.equal(accuracy('Hi', 5, 5), 0)
})
