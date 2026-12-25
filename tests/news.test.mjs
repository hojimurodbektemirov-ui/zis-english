import test from 'node:test'
import assert from 'node:assert/strict'
import { NEWS } from '../src/data/news.js'
import { newsList, mergeRead, createReadStore } from '../src/lib/news.js'

const mem = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) } }

test('har bir yangilik to‘liq: noyob id, sana, sahifa va uch tilda matn', () => {
  const all = newsList(Date.parse('2026-12-25'))
  assert.equal(new Set(all.map((n) => n.id)).size, all.length)
  for (const n of [...NEWS, ...all]) {
    assert.match(n.date, /^\d{4}-\d\d-\d\d$/, n.id); assert.match(n.to, /^\//, n.id)
    for (const l of ['en', 'ru', 'uz']) assert.ok(n.title[l] && n.text[l], `${n.id}: ${l}`)
  }
})

test('yangisi tepada, 60 kundan eskisi tushib qoladi', () => {
  const items = ['2026-10-01', '2026-12-01', '2026-12-20'].map((date) => ({ id: date, date }))
  assert.deepEqual(newsList(Date.parse('2026-12-25'), items).map((n) => n.id), ['2026-12-20', '2026-12-01'])
})

test('belgilar boshqa qurilmadagi bilan birlashadi va qayta ochilganda saqlanadi', async () => {
  let server = ['a']
  const remote = { load: async () => server, save: async (ids) => { server = ids } }
  const storage = mem()
  const s = createReadStore({ key: 'k', storage, remote })
  await s.sync(); assert.deepEqual(s.get(), ['a'])
  await s.mark(['b', 'c']); assert.deepEqual(server, ['a', 'b', 'c'])
  assert.deepEqual(createReadStore({ key: 'k', storage }).get(), ['a', 'b', 'c'])
})

test('server ishlamasa belgi brauzerda qoladi, keyin yuboriladi', async () => {
  let down = true, server = []
  const remote = { load: async () => { if (down) throw new Error('offline'); return server }, save: async (ids) => { server = ids } }
  const s = createReadStore({ key: 'k', storage: mem(), remote })
  await s.mark(['a']); assert.deepEqual(s.get(), ['a']); assert.deepEqual(server, [])
  down = false; await s.sync(); assert.deepEqual(server, ['a'])
})

test('belgilar soni cheklangan, oxirgilari qoladi', () => {
  const r = mergeRead([], Array.from({ length: 60 }, (_, i) => 'n' + i))
  assert.equal(r.length, 40); assert.equal(r.at(-1), 'n59')
})
