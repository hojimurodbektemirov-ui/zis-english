import test from 'node:test'
import assert from 'node:assert/strict'
import { IELTS_SPEAKING_GUIDE, CEFR_SPEAKING_GUIDE, splitBlanks } from '../src/data/speakingGuides.js'

test('speaking guide: [bo‘sh joy]lar to‘g‘ri ajratiladi', () => {
  assert.deepEqual(splitBlanks('I like [narsa] a lot.'), ['I like ', { blank: 'narsa' }, ' a lot.'])
  assert.deepEqual(splitBlanks('[A] or [B]'), [{ blank: 'A' }, ' or ', { blank: 'B' }])
})

test('speaking guide: har blok to‘liq, qavslar juft, muallif izlari yo‘q', () => {
  const ok = new Set(['steps', 'phrases', 'template', 'tip', 'practice'])
  for (const g of [IELTS_SPEAKING_GUIDE, CEFR_SPEAKING_GUIDE]) {
    assert.ok(g.title && g.lead && g.sections.length >= 4)
    for (const s of g.sections) for (const b of s.blocks) {
      assert.ok(ok.has(b.type), `${s.title}: ${b.type}`)
      if (b.type === 'template') { assert.ok(b.text || b.example, s.title); if (b.text) assert.equal((b.text.match(/\[/g) || []).length, (b.text.match(/\]/g) || []).length, b.title) }
      if (b.type === 'practice') assert.ok(b.items.length && b.seconds > 0)
    }
  }
  assert.deepEqual(CEFR_SPEAKING_GUIDE.sections.map((s) => s.title.split(' ')[1]), ['1.1', '1.2', '2', '3'])
  assert.doesNotMatch(JSON.stringify([IELTS_SPEAKING_GUIDE, CEFR_SPEAKING_GUIDE]), /azizbek|language room|elon|iphone|samarkand/i)
})
