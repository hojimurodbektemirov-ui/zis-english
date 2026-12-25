import test from 'node:test'
import assert from 'node:assert/strict'
import { LISTENING_EX, BUSINESS_EX } from '../src/data/practice/listening.js'
import { DICTATION_TOPICS } from '../src/data/practice/dictation.js'
import { ARTICLES, CONVERSATIONS } from '../src/data/practice/listenSpeak.js'
import { sentences, speechParts } from '../src/data/practice/helpers.js'
import { diffWords, similarity, words, shuffleOptions, pictureQuiz, phrasesUsed, productiveScore, countWords } from '../src/lib/practice.js'
import { SPEAKING_TASKS, WRITING_TASKS } from '../src/data/practice/productive.js'
import { READING_EX } from '../src/data/practice/reading.js'
import { GRAMMAR, TENSES } from '../src/data/practice/grammar.js'
import { PICTURE_TOPICS, VOCAB_EX, WORD_SKILLS } from '../src/data/practice/words.js'

const norm = (s) => s.trim().toLowerCase().replace(/[.’'"]/g, '').replace(/\s+/g, ' ')

function checkQuestions(id, qs) {
  assert.ok(qs.length >= 4, id + ': savollar kam')
  for (const q of qs) {
    if (q.type === 'mcq') assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, `${id}: ${q.text}`)
    else if (q.type === 'tf') assert.ok(['TRUE', 'FALSE'].includes(q.answer), id)
    else if (q.type === 'gap') { assert.ok(q.accept.length > 0, id); for (const a of q.accept) assert.equal(a, norm(a), `${id}: gap javobi normallashtirilgan bo‘lishi kerak — ${a}`) }
    else assert.fail(id + ': noma’lum savol turi ' + q.type)
  }
}

test('practice: listening va business mashqlari to‘g‘ri tuzilgan', () => {
  const ids = new Set()
  for (const x of [...LISTENING_EX, ...BUSINESS_EX]) {
    assert.ok(!ids.has(x.id), 'takror id ' + x.id); ids.add(x.id)
    for (const [w, t] of x.script) { assert.ok(x.names[w], `${x.id}: ${w} ismi yo‘q`); assert.ok(t.length > 2) }
    checkQuestions(x.id, x.questions)
  }
  for (const lv of ['Beginner', 'A1', 'A2', 'B1', 'B2']) assert.ok(LISTENING_EX.filter((x) => x.level === lv).length >= 4, lv)
})

test('practice: diktant 8 mavzu × 4 daraja, maqola va suhbatlar', () => {
  assert.equal(DICTATION_TOPICS.length, 8)
  for (const t of DICTATION_TOPICS) { assert.equal(t.levels.length, 4); t.levels.forEach((l) => assert.ok(l.length >= 4)) }
  for (const a of ARTICLES) assert.ok(sentences(a.text).length >= 4, a.id)
  for (const c of CONVERSATIONS) for (const [w] of c.lines) assert.ok(c.names[w], c.id)
  assert.equal(new Set(['Level 1', 'Level 2', 'Level 3', 'Level 4'].map((l) => ARTICLES.filter((a) => a.level === l).length)).size, 1)
})

test('practice: diktant tekshiruvi so‘zma-so‘z', () => {
  const r = diffWords('Don’t forget your passport and your ticket.', "dont forget you passport and your ticket")
  assert.deepEqual(r.parts.map((p) => p.ok), [false, true, false, true, true, true, true])
  assert.equal(r.score, 5); assert.equal(r.total, 7)
  assert.equal(diffWords('I have 3 books.', 'I have three books').score, 4)
  assert.equal(diffWords("It's a high-speed train.", "it's a high speed train").score, 4)
  assert.equal(diffWords('Hello there.', '').score, 0)
  assert.deepEqual(words('Twenty-four, OK?'), ['twenty', 'four', 'ok'])
})

test('practice: nutq o‘xshashligi', () => {
  assert.equal(similarity('I go to school by bus.', 'i go to school by bus'), 100)
  assert.ok(similarity('I go to school by bus.', 'i go to school') < 80)
  assert.equal(similarity('Hello.', ''), 0)
})

test('practice: reading, grammar, vocabulary, word skills', () => {
  const ids = new Set([...LISTENING_EX, ...BUSINESS_EX].map((x) => x.id))
  for (const x of [...READING_EX, ...GRAMMAR, ...TENSES, ...VOCAB_EX, ...WORD_SKILLS, ...PICTURE_TOPICS]) { assert.ok(!ids.has(x.id), 'takror id ' + x.id); ids.add(x.id) }
  for (const x of READING_EX) { assert.ok(x.text.length >= 1); for (const t of x.text) { assert.equal(speechParts(t).join(' '), t, x.id + ': ovozda matn yo‘qolmasin'); assert.ok(speechParts(t).every((p) => p.length <= 600), x.id) } checkQuestions(x.id, x.questions) }
  for (const x of [...GRAMMAR, ...TENSES, ...WORD_SKILLS]) { assert.ok(x.rule, x.id); checkQuestions(x.id, x.questions) }
  for (const x of VOCAB_EX) checkQuestions(x.id, x.questions)
  for (const lv of ['A1', 'A2', 'B1', 'B2']) { assert.ok(GRAMMAR.filter((x) => x.level === lv).length >= 4, lv); assert.ok(WORD_SKILLS.filter((x) => x.level === lv).length >= 2, lv) }
  for (const t of PICTURE_TOPICS) { assert.ok(t.words.length >= 8); assert.equal(new Set(t.words.map((w) => w[0])).size, t.words.length, t.id + ': rasmlar takrorlangan') }
})

test('practice: variantlarni aralashtirish javobni saqlaydi', () => {
  for (const q of shuffleOptions([...GRAMMAR, ...VOCAB_EX].flatMap((x) => x.questions))) if (q.type === 'mcq') assert.ok(q.options[q.answer] !== undefined)
  const orig = GRAMMAR[0].questions[0]; const sh = shuffleOptions([orig])[0]
  assert.equal(sh.options[sh.answer], orig.options[orig.answer])
  const pq = pictureQuiz(PICTURE_TOPICS[0].words); assert.equal(pq.length, 10); for (const q of pq) assert.equal(new Set(q.options).size, 4)
})

test('practice: speaking va writing — namuna javob talablarga mos', () => {
  for (const x of SPEAKING_TASKS) {
    assert.ok(phrasesUsed(x.model, x.phrases).length >= Math.ceil(x.phrases.length / 2), x.id + ': namunada iboralar kam')
    assert.ok(x.points.length >= 3 && x.seconds > 0 && x.prep > 0, x.id)
  }
  for (const x of WRITING_TASKS) {
    const n = countWords(x.model)
    assert.ok(n >= x.min && n <= x.max * 1.3, `${x.id}: namuna ${n} so‘z, talab ${x.min}–${x.max}`)
    assert.ok(phrasesUsed(x.model, x.phrases).length >= Math.ceil(x.phrases.length / 2), x.id + ': namunada iboralar kam')
  }
  for (const lv of ['A1', 'A2', 'B1', 'B2']) { assert.equal(SPEAKING_TASKS.filter((x) => x.level === lv).length, 3); assert.equal(WRITING_TASKS.filter((x) => x.level === lv).length, 3) }
  assert.deepEqual(phrasesUsed('In my opinion, I DON’T like it.', ['in my opinion', "i don't like", 'however']), ['in my opinion', "i don't like"])
  assert.equal(productiveScore({ words: 100, target: 100, used: 5, phrases: 5, ticked: 4, points: 4 }), 100)
  assert.ok(productiveScore({ words: 20, target: 100, used: 0, phrases: 5, ticked: 0, points: 4 }) < 20)
})

test('serverdagi jurnaldan tiklash: prefiks olib tashlanadi, eng yaxshi natija qoladi', async () => {
  const { bestFromRefs } = await import('../src/lib/practice.js')
  const rows = [{ ref: 'course-a1-1', accuracy: 0.6 }, { ref: 'course-a1-1', accuracy: '0.9' }, { ref: 'course-b1-2', accuracy: 0 }, { ref: 'unit-3', accuracy: 1 }, { ref: null, accuracy: 1 }]
  assert.deepEqual(bestFromRefs(rows, 'course-'), { 'a1-1': 90, 'b1-2': 0 })
  assert.deepEqual(bestFromRefs(null, 'course-'), {})
})
