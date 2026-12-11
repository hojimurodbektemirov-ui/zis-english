import test from 'node:test'
import assert from 'node:assert/strict'
import { IELTS_COURSE } from '../src/data/course/ielts.js'
import { CEFR_COURSE } from '../src/data/course/cefr.js'
import { M } from '../src/data/course/helpers.js'

const all = [IELTS_COURSE, CEFR_COURSE].flatMap((c) => c.modules.flatMap((m) => m.lessons))

test('kurslar: darslar soni va id lar takrorlanmaydi', () => {
  assert.ok(IELTS_COURSE.modules.flatMap((m) => m.lessons).length >= 24)
  assert.ok(CEFR_COURSE.modules.flatMap((m) => m.lessons).length >= 40)
  assert.deepEqual(CEFR_COURSE.modules.map((m) => m.tag), ['A1', 'A2', 'B1', 'B2', 'C1'])
  const ids = all.map((l) => l.id)
  assert.equal(new Set(ids).size, ids.length)
})

test('kurslar: har bir dars to‘liq va savollar to‘g‘ri tuzilgan', () => {
  for (const l of all) {
    assert.ok(l.title && l.minutes > 0, l.id)
    assert.ok(l.sections?.length || l.passage || l.audio || l.vocab?.length, l.id + ': kontent yo‘q')
    assert.ok((l.practice?.length || 0) >= 4 || l.task, l.id + ': mashq kam')
    for (const q of l.practice || []) {
      const where = `${l.id}: ${q.text}`
      assert.ok(q.text, where)
      if (q.type === 'mcq') {
        assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, where)
        assert.equal(new Set(q.options).size, q.options.length, where + ' — takror variant')
      } else if (q.type === 'gap') {
        assert.ok(q.accept.length && q.accept.every((a) => a && a === a.toLowerCase().trim()), where)
      } else if (q.type === 'tfng') {
        assert.ok(['TRUE', 'FALSE', 'NOT GIVEN'].includes(q.answer), where)
      } else assert.fail(where + ' — noma’lum tur ' + q.type)
    }
    for (const v of l.vocab || []) assert.ok(v[0] && v[1], l.id + ' lug‘at')
  }
})

test('M(): to‘g‘ri javob o‘z joyida, variantlar yo‘qolmaydi', () => {
  const q = M('Test question here', ['right', 'w1', 'w2', 'w3'])
  assert.equal(q.options[q.answer], 'right')
  assert.deepEqual([...q.options].sort(), ['right', 'w1', 'w2', 'w3'].sort())
})
