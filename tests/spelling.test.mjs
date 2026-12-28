import test from 'node:test'
import assert from 'node:assert/strict'
import { scramble, letterTiles, blankIndex, blankOptions, wordScore, stars, rowToList, shareUrl } from '../src/lib/spelling.js'
import { SPELL_LISTS, SPELL_MODES } from '../src/data/practice/spelling.js'

const sorted = (a) => [...a].sort().join('')

test('spelling: ro‘yxatlar to‘g‘ri — faqat kichik harflar, tarjima va rasm bor, takror yo‘q', () => {
  assert.ok(SPELL_LISTS.length >= 8)
  assert.deepEqual(SPELL_LISTS[0].words.map((w) => w.w), ['favourite', 'animal', 'soft', 'long', 'ears', 'tail', 'carrots', 'fresh', 'jump', 'gentle'])
  for (const l of SPELL_LISTS) {
    assert.equal(new Set(l.words.map((w) => w.w)).size, l.words.length, l.id)
    for (const w of l.words) { assert.match(w.w, /^[a-z]+$/, `${l.id}: ${w.w}`); assert.ok(w.uz && w.e, `${l.id}: ${w.w}`) }
  }
  assert.deepEqual(SPELL_MODES.map((m) => m.id), ['missing', 'scramble', 'look', 'listen'])
})

test('spelling: aralash harflar — o‘sha harflar, boshqa tartib', () => {
  for (const l of SPELL_LISTS) for (const { w } of l.words) {
    const s = scramble(w)
    assert.equal(sorted(s), sorted(w), w)
    if (new Set(w).size > 1) assert.notEqual(s.join(''), w, w)
  }
  assert.deepEqual(scramble('aa'), ['a', 'a'])
})

test('spelling: klaviatura so‘zning barcha harflarini o‘z ichiga oladi, takrorsiz', () => {
  for (const w of ['favourite', 'cat', 'teacher']) {
    const t = letterTiles(w, 10)
    assert.equal(new Set(t).size, t.length, w)
    assert.ok([...w].every((c) => t.includes(c)), w)
    assert.ok(t.length >= 10)
  }
})

test('spelling: tushib qolgan harf — unli tanlanadi, variantlarda to‘g‘ri javob bor', () => {
  for (let k = 0; k < 50; k++) {
    const i = blankIndex('carrots')
    assert.ok('aeiou'.includes('carrots'[i]))
  }
  assert.ok(blankIndex('dry') > 0)
  const o = blankOptions('e')
  assert.equal(o.length, 3); assert.ok(o.includes('e')); assert.equal(new Set(o).size, 3)
  assert.ok(blankOptions('t').every((c) => !'aeiou'.includes(c)))
})

test('spelling: ball va yulduzlar', () => {
  assert.deepEqual([0, 1, 2, 3, 9].map(wordScore), [1, 0.5, 0.5, 0.25, 0.25])
  assert.deepEqual([100, 90, 89, 60, 10].map(stars), [3, 3, 2, 2, 1])
})

test('spelling: klaviatura barcha harflarni bir martadan qamraydi, test tekshiruvi', async () => {
  const { QWERTY, ABC_ROWS, checkTest } = await import('../src/lib/spelling.js')
  for (const rows of [QWERTY, ABC_ROWS]) assert.equal(sorted(rows.join('')), 'abcdefghijklmnopqrstuvwxyz')
  assert.ok(ABC_ROWS.every((r) => r.length <= 6))
  assert.deepEqual(checkTest([' Soft ', 'lon', undefined], ['soft', 'long', 'ears']), { ok: [true, false, false], n: 1 })
})

test('spelling: ustoz so‘zlari — ajratish, imlo takliflari, rasm manzili faqat Wikimedia', async () => {
  const { splitWords, editDistance, suggestLocal, platformWords, safeImg } = await import('../src/lib/wordAuto.js')
  assert.deepEqual(splitWords('Rabbit, carrot;\nJUMP  rabbit. a, ice-cream'), ['rabbit', 'carrot', 'jump', 'icecream'])
  assert.equal(splitWords(Array.from({ length: 30 }, (_, i) => 'w' + 'abcdefghijklmnopqrstuvwxyzabcd'[i]).join(' ')).length, 20)
  assert.equal(editDistance('carot', 'carrot'), 1); assert.equal(editDistance('kitten', 'sitting'), 3); assert.equal(editDistance('', 'ab'), 2)
  assert.ok(platformWords().size > 250)
  assert.equal(platformWords().get('carrots').e, '🥕')
  assert.ok(suggestLocal('rabit').includes('rabbit') || suggestLocal('favorite').includes('favourite'))
  assert.deepEqual(suggestLocal('cat'), suggestLocal('cat').filter((w) => w !== 'cat'))
  assert.equal(safeImg('https://upload.wikimedia.org/wikipedia/commons/a/b.jpg'), 'https://upload.wikimedia.org/wikipedia/commons/a/b.jpg')
  assert.ok(safeImg('https://thumb.wikimedia.org/wikipedia/commons/thumb/a/b.jpg/330px-b.jpg?utm_source=x'))
  for (const bad of ['https://thumb.wikimedia.org.evil.com/x.jpg', 'http://upload.wikimedia.org/x.jpg', 'https://evil.com/x.jpg', 'javascript:alert(1)', 'https://upload.wikimedia.org/x" onerror="x', null]) assert.equal(safeImg(bad), '', String(bad))
})

test('spelling: ustoz ro‘yxati tozalanadi, ota-onalar havolasi ro‘yxat id’siga bog‘liq', () => {
  const l = rowToList({ id: 'abc', title: 'Day 1', data: { words: [{ w: 'taxi', uz: 'taksi', e: '🚕', img: 'https://evil.example/x.png' }, { w: 'BAD word' }, null] } })
  assert.deepEqual(l.words, [{ w: 'taxi', uz: 'taksi', e: '🚕', img: '' }])
  assert.deepEqual(rowToList({ id: 'x' }).words, [])
  assert.equal(shareUrl('https://zis-english.uz', '/', l.id), 'https://zis-english.uz/mashq/t-abc')
  assert.equal(shareUrl('https://a.github.io', '/zis-english', l.id), 'https://a.github.io/zis-english/mashq/t-abc')
})
