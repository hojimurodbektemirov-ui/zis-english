import test from 'node:test'
import assert from 'node:assert/strict'
import { duelRanking } from '../src/lib/engine.js'
import { baseForms, cleanWord } from '../src/lib/dict.js'
import { currentLevel, nextSteps, ROAD } from '../src/lib/roadmap.js'
import { GRAMMAR } from '../src/data/content.js'
import { MOCK_PASSAGES, MOCK_LISTEN } from '../src/data/mockBank.js'

test('jonli duel: ko‘p ball yutadi, teng bo‘lsa — tezroq tugatgan', () => {
  const peers = [{ id: 'a', name: 'Ali', role: 'student' }, { id: 'b', name: 'Ustoz', role: 'teacher' }, { id: 'c', name: 'Vali', role: 'student' }]
  const r = duelRanking(peers, { a: { score: 7, ms: 50000 }, b: { score: 7, ms: 42000 }, c: { score: 3, ms: 30000 } })
  assert.deepEqual(r.map((x) => x.id), ['b', 'a', 'c'])
  assert.equal(duelRanking(peers, {}).every((x) => x.score === 0), true) // hali javob yo'q
})

test('lug‘at: so‘z tozalanadi va asos shakllar topiladi', () => {
  assert.equal(cleanWord('“Habits,'), 'habits')
  assert.equal(cleanWord('people’s'), 'people')
  assert.ok(baseForms('studies').includes('study'))
  assert.ok(baseForms('stopped').includes('stop'))
  assert.ok(baseForms('making').includes('make'))
})

test('roadmap: daraja testi bo‘lmasa sinfdan taxmin, shartlar to‘g‘ri hisoblanadi', () => {
  assert.deepEqual(currentLevel(null, 9), { lvl: 'A2', sure: false })
  assert.deepEqual(currentLevel({ level: 'B2' }, 5), { lvl: 'B2', sure: true })
  const { next, steps } = nextSteps({ cur: 'B1', placement: { level: 'B2' }, learned: 500, bestBand: 5.5, streak: 7 })
  assert.equal(next.lvl, 'B2')
  assert.equal(steps.every((s) => s.ok), true)
  assert.equal(nextSteps({ cur: 'C2', placement: null, learned: 0, bestBand: null, streak: 0 }).next, null)
  assert.ok(ROAD.every((r, i) => i === 0 || r.hours > ROAD[i - 1].hours))
})

test('mashqlar banki: har savolda to‘g‘ri javob variantlar ichida', () => {
  for (const q of [...GRAMMAR.middle, ...GRAMMAR.exam, ...MOCK_LISTEN, ...MOCK_PASSAGES.flatMap((p) => p.qs)]) {
    assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, q.prompt)
  }
  assert.ok(GRAMMAR.middle.length >= 45 && GRAMMAR.exam.length >= 60)
})

test('1–4-sinf o‘yinlari: har unitda o‘yin uchun yetarli so‘z, yulduz hisobi to‘g‘ri', async () => {
  const { PRIMARY } = await import('../src/data/primary/index.js')
  const { GAMES, playable, singleWords, memoryStars, whackStars } = await import('../src/lib/kidgames.js')
  for (const g of [1, 2, 3, 4]) for (const u of PRIMARY[g].units.filter((x) => !x.review)) {
    assert.ok(u.words.length >= 6, `${u.id}: xotira o‘yini uchun 6 so‘z`)
    assert.ok(u.words.every((w) => w.pic && w.en), `${u.id}: har so‘zda rasm`)
    assert.ok(u.chant.length >= 2 && u.chant.every((l) => l.split(/\s+/).some((x) => x.replace(/[^a-z’']/gi, '').length >= 3)), `${u.id}: qo‘shiq savoli uchun so‘z`)
    assert.ok(GAMES.filter(([x]) => playable(u, x)).length >= 5, `${u.id}: kamida 5 o‘yin`)
    if (playable(u, 'letters')) assert.ok(singleWords(u.words).length >= 3)
  }
  assert.equal(memoryStars(6, 6), 3); assert.equal(memoryStars(12, 6), 2); assert.equal(memoryStars(20, 6), 1)
  assert.equal(whackStars(10), 3); assert.equal(whackStars(6), 2); assert.equal(whackStars(1), 0)
})

test('1–4-sinf: har dars turida ichki ishlanma (maqsad, bosqich, uy vazifasi) bor', async () => {
  const { PRIMARY, lessonGuide } = await import('../src/data/primary/index.js')
  for (const g of [1, 2, 3, 4]) for (const u of PRIMARY[g].units) {
    for (const kind of u.review ? ['krev'] : ['kids', 'ksent', 'kstory', 'ktest']) {
      const L = lessonGuide(kind, u.id)
      assert.ok(L && L.aims.length && L.stages.length && L.hw && L.diff && L.materials, `${u.id}/${kind}`)
    }
  }
})

test('Kun so‘zi: har kuni yangi, 60 ta to‘liq yozuv, yarim tunda (Toshkent) almashadi', async () => {
  const { WORDS, wordOfDay, dayNumber } = await import('../src/data/wordOfDay.js')
  assert.ok(WORDS.length >= 60)
  assert.equal(new Set(WORDS.map((w) => w[0])).size, WORDS.length, 'takror so‘z yo‘q')
  assert.ok(WORDS.every((w) => w.length === 9 && w.every(Boolean) && w[3].toLowerCase().includes(w[0].slice(0, 4))), 'misolda so‘z bor')
  const d = dayNumber(Date.UTC(2026, 11, 10, 12))
  assert.notEqual(wordOfDay(d).en, wordOfDay(d + 1).en)
  assert.equal(dayNumber(Date.UTC(2026, 11, 10, 18, 59)), d) // 23:59 Toshkent
  assert.equal(dayNumber(Date.UTC(2026, 11, 10, 19, 0)), d + 1) // 00:00 Toshkent
  assert.equal(wordOfDay(-1).en, WORDS.at(-1)[0])
})

test('Stories: A1–C2, har hikoyada uch tilda teng paragraf, lug‘at va to‘g‘ri test', async () => {
  const { STORIES, STORY_LEVELS } = await import('../src/data/stories.js')
  assert.deepEqual([...new Set(STORIES.map((s) => s.level))], STORY_LEVELS)
  assert.equal(new Set(STORIES.map((s) => s.id)).size, STORIES.length)
  for (const s of STORIES) {
    assert.ok(s.en.length > 0 && s.en.length === s.uz.length && s.en.length === s.ru.length, s.id)
    assert.ok([s.title, s.tUz, s.tRu, s.scene, ...s.en, ...s.uz, ...s.ru].every(Boolean), s.id)
    assert.ok(s.ru.every((p) => /[а-яё]/i.test(p)) && s.words.every((w) => w.length === 3 && w.every(Boolean)), s.id)
    assert.ok(s.questions.length >= 4 && s.questions.every((q) => q.type === 'tf' ? ['TRUE', 'FALSE'].includes(q.answer) : q.options[q.answer]), s.id)
  }
})

test('Vocab Tests: 12 ta test, rasmlar bor, krossvord kesishmalari mos', async () => {
  const { readFileSync } = await import('node:fs')
  const { VOCAB_UNITS, norm } = await import('../src/data/vocabTests.js')
  const art = readFileSync(new URL('../src/components/VocabArt.jsx', import.meta.url), 'utf8')
  assert.equal(VOCAB_UNITS.length, 12)
  assert.equal(new Set(VOCAB_UNITS.map((u) => u.id)).size, 12)
  assert.equal(norm('  Look  It’Up '), "look it'up")
  for (const u of VOCAB_UNITS) {
    assert.ok(['picture', 'match', 'choose', 'type', 'crossword'].includes(u.kind), u.id)
    assert.ok(u.title && u.tUz && /[а-яё]/i.test(u.tRu) && u.task.en && u.task.uz && /[а-яё]/i.test(u.task.ru), u.id)
    for (const x of u.items) {
      assert.ok(x.answer && x.uz && /[а-яё]/i.test(x.ru), u.id + ' ' + x.answer)
      if (u.kind === 'picture') assert.ok(art.includes(`\n  ${x.art}: `), 'rasm yo‘q: ' + x.art)
      if (u.kind === 'choose' || u.kind === 'type') assert.equal(x.prompt.split('___').length, 2, x.prompt)
      if (x.options) assert.ok(x.options.includes(x.answer), x.prompt)
    }
    if (u.kind === 'crossword') {
      const [w, h] = u.size, grid = {}
      for (const x of u.items) {
        const [r, c, d] = x.at
        ;[...x.answer.toUpperCase()].forEach((ch, k) => {
          const rr = d === 'd' ? r + k : r, cc = d === 'a' ? c + k : c, key = rr + ',' + cc
          assert.ok(rr < h && cc < w, x.answer)
          assert.ok(!grid[key] || grid[key] === ch, 'kesishma: ' + x.answer)
          grid[key] = ch
        })
      }
    }
  }
})

test('IELTS Listening Words: transkripsiya va ikki tarjima to‘liq, takror yo‘q', async () => {
  const { COMMON_WORDS, MAP_WORDS } = await import('../src/data/ieltsWords.js')
  const all = COMMON_WORDS.flatMap(([, , w]) => w)
  assert.ok(all.length >= 280, 'so‘zlar soni: ' + all.length)
  assert.equal(new Set(all.map((w) => w[0].toLowerCase())).size, all.length, 'takror so‘z bor')
  for (const w of all) assert.ok(w.length === 4 && w.every(Boolean) && /[а-яё]/i.test(w[3]) && !/[/]/.test(w[1]), w[0])
  const maps = MAP_WORDS.flatMap(([, , w]) => w)
  assert.ok(maps.length >= 55)
  for (const w of maps) assert.ok(w.length === 5 && w.every(Boolean) && /[а-яё]/i.test(w[3]) && /[.?]$/.test(w[4]), w[0])
})

test('IELTS missiyalari: 16 ta, mashqlar yaroqli', async () => {
  const { MISSIONS, fixParts, starsFor } = await import('../src/data/ieltsMissions.js')
  const { tiles, builderCorrect } = await import('../src/lib/lessonGames.js')
  const { diffWords } = await import('../src/lib/practice.js')
  const list = MISSIONS.flatMap((m) => m.list)
  assert.equal(new Set(list.map((m) => m.id)).size, 16)
  for (const m of list) {
    assert.equal(m.items.length, 7, m.id)
    for (const x of m.items) {
      if (x.t === 'pick') assert.ok(new Set(x.o).size === 3 && x.e, x.q)
      if (x.t === 'fix') { assert.equal((x.s.match(/\*/g) || []).length, 2, x.s); assert.ok(fixParts(x.s).bad >= 0 && x.to && x.e, x.s) }
      if (x.t === 'build') assert.ok(x.uz && tiles(x.s).length >= 5 && builderCorrect(x.s.split(' '), x.s), x.s)
      if (x.t === 'hear') { const d = diffWords(x.s, x.s.toLowerCase().replace(/[.,]/g, '')); assert.ok(d.score === d.total && !d.extra.length && x.uz, x.s) }
    }
  }
  assert.deepEqual(fixParts('We *go*, then rest.'), { words: ['We', 'go,', 'then', 'rest.'], bad: 1 })
  assert.deepEqual([59, 60, 80, 100].map(starsFor), [0, 1, 2, 3])
})

test('cue-card va sayohat ma’lumotlari to‘liq', async () => {
  const { CUE_CARDS } = await import('../src/data/cueCards.js')
  const { STOPS } = await import('../src/data/trip.js')
  assert.equal(new Set(CUE_CARDS.map((c) => c[1])).size, CUE_CARDS.length)
  for (const c of CUE_CARDS) assert.ok(c[2].length === 4 && c[2][3].startsWith('and explain') && c[3].length === 2 && c[4].length === 3, c[1])
  STOPS.forEach((s, i) => assert.ok(s.length === 6 && s.every(Boolean) && (!i || s[0] > STOPS[i - 1][0]), s[2]))
})

test('yil yakuni va sayohat kunlari', async () => {
  const { reviewYear, yearReview, tripDays } = await import('../src/lib/progress.js')
  assert.deepEqual(['2026-12-01', '2027-01-31', '2026-07-01'].map(reviewYear), [2026, 2026, null])
  const log = (at, xp, activity = 'lesson') => ({ at, xp, activity, accuracy: 1 })
  // 31-dekabr 20:00 UTC — Toshkentda allaqachon yangi yil: 2026 ga kirmaydi
  const logs = [log('2026-03-01T06:00:00Z', 25), log('2026-03-02T06:00:00Z', 40, 'vocab'), log('2026-05-05T06:00:00Z', 5), log('2026-12-31T20:00:00Z', 90)]
  const r = yearReview(logs, 2026)
  assert.deepEqual([r.xp, r.bestMonth, r.activeDays, r.bestDay, r.lessons], [70, 2, 3, 40, 2])
  assert.equal(yearReview([], 2026).xp, 0)
  assert.equal(tripDays('t', logs), 3)
  assert.equal(tripDays('t', logs, 7), 7)
})
