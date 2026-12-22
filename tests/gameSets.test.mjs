import test from 'node:test'
import assert from 'node:assert/strict'
import { createStore, mergeSets } from '../src/lib/gameSets.js'

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) } }
function server(rows = []) {
  const db = new Map(rows.map((r) => [r.id, r]))
  return { db, down: false, async list() { if (this.down) throw new Error('tarmoq'); return [...db.values()] }, async save({ id, title, data }) { if (this.down) throw new Error('tarmoq'); db.set(id, { id, title, data }) }, async remove(id) { if (this.down) throw new Error('tarmoq'); db.delete(id) } }
}
const row = (id, title = id) => ({ id, title, data: { text: title } })
const ids = (s) => s.get().items.map((i) => i.id)

test('birlashtirish: yuborilmagan o‘zgarish qoladi, boshqa qurilmada o‘chirilgani yo‘qoladi', () => {
  const out = mergeSets([row('a', 'server'), row('b')], [{ ...row('a', 'yangi'), dirty: true }, row('old'), { ...row('c'), dirty: true }])
  assert.deepEqual(out.map((i) => [i.id, i.title]), [['a', 'yangi'], ['b', 'b'], ['c', 'c']])
})

test('saqlangan ro‘yxat boshqa qurilmada ham chiqadi', async () => {
  const remote = server()
  const one = createStore({ key: 'k', remote, storage: memory(), delay: 1e6 })
  await one.refresh(); one.save(row('5-A')); await one.flush()
  assert.equal(one.get().state, 'saved')
  const two = createStore({ key: 'k', remote, storage: memory(), delay: 1e6 })
  await two.refresh(); assert.deepEqual(ids(two), ['5-A'])
  two.remove('5-A'); await two.flush()
  await one.refresh(); assert.deepEqual(ids(one), [])
})

test('server ishlamasa yozuv brauzerda qoladi va keyin yuboriladi', async () => {
  const remote = server(), storage = memory(); remote.down = true
  const a = createStore({ key: 'k', remote, storage, delay: 1e6 })
  a.save(row('x')); await a.flush()
  assert.equal(a.get().state, 'error'); assert.deepEqual(ids(a), ['x'])
  remote.down = false
  const b = createStore({ key: 'k', remote, storage, delay: 1e6 })
  await b.refresh(); assert.equal(b.get().state, 'saved'); assert.ok(remote.db.has('x'))
})

test('yuborilayotganda yozilgan o‘zgarish yo‘qolmaydi', async () => {
  const remote = server()
  const s = createStore({ key: 'k', remote, storage: memory(), delay: 1e6 })
  await s.refresh(); s.save(row('x', '1'))
  const sending = s.flush(); s.save(row('x', '2')); await sending
  await s.flush(); assert.equal(remote.db.get('x').title, '2')
})

test('namuna serverga yuborilmaydi va hisobdagi ro‘yxat uning o‘rnini oladi', async () => {
  const sample = () => [{ ...row('namuna'), sample: true }]
  const empty = server(), s = createStore({ key: 'k', remote: empty, storage: memory(), sample, delay: 1e6 })
  await s.refresh(); assert.deepEqual(ids(s), ['namuna']); assert.equal(empty.db.size, 0)
  s.save(row('namuna')); await s.flush(); assert.equal(empty.db.size, 1)
  s.remove('namuna'); assert.deepEqual(ids(s), ['namuna'])
  await s.flush(); assert.equal(empty.db.size, 0)
  const full = createStore({ key: 'k', remote: server([row('5-A')]), storage: memory(), sample, delay: 1e6 })
  await full.refresh(); assert.deepEqual(ids(full), ['5-A'])
})

test('kirishdan oldingi yozuvlar faqat bo‘sh hisobga ko‘chadi', async () => {
  const initial = () => [{ ...row('eski'), adopt: true }]
  const empty = server(), a = createStore({ key: 'k', remote: empty, storage: memory(), initial, delay: 1e6 })
  assert.deepEqual(ids(a), ['eski']); await a.refresh(); assert.ok(empty.db.has('eski'))
  const full = server([row('5-A')]), b = createStore({ key: 'k', remote: full, storage: memory(), initial, delay: 1e6 })
  await b.refresh(); assert.deepEqual(ids(b), ['5-A']); assert.equal(full.db.size, 1)
})
