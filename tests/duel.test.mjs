import test from 'node:test'
import assert from 'node:assert/strict'
import { createDuel, LEAD_MS } from '../src/lib/duelSync.js'

// Ikki (yoki undan ko'p) o'yinchini soxta "realtime" kanal orqali bog'laymiz.
// Har bir o'yinchining soati boshqacha (skew), xabarlarni yo'qotish ham mumkin.
function room() {
  let t = 1_000_000 // umumiy "haqiqiy" vaqt
  const players = []
  const drop = { on: false }
  const net = (from, msg) => { if (drop.on) return; for (const p of players) if (p !== from && p.online) p.d.handle(structuredClone(msg)) }
  function join(name, { host = false, skew = 0 } = {}) {
    const p = { name, online: true, me: { id: name, name, role: 'student', host } }
    p.d = createDuel({ me: p.me, host, clock: () => t + skew, send: (m) => net(p, m) })
    players.push(p); p.d.hello(); return p
  }
  return { join, players, drop, tick: (ms) => { t += ms; for (const p of players) p.online && p.d.beat() } }
}
const qs = Array.from({ length: 10 }, (_, k) => ({ prompt: 'q' + k, options: [{ label: 'a' }, { label: 'b' }], answer: 0, topic: 'T' }))

test('duel: soatlari 2 daqiqa farq qilsa ham ikkala o‘yinchida savollar bir vaqtda chiqadi', () => {
  const r = room()
  const host = r.join('host', { host: true })
  const fast = r.join('fast', { skew: +120_000 }) // soati 2 daqiqa oldinda
  const slow = r.join('slow', { skew: -90_000 })  // soati 1.5 daqiqa orqada
  host.d.start(qs, 60)
  for (const p of [host, fast, slow]) assert.equal(p.d.phase(), 'count', p.name)
  r.tick(LEAD_MS)
  for (const p of [host, fast, slow]) assert.equal(p.d.phase(), 'play', p.name)
  r.tick(59_000)
  for (const p of [host, fast, slow]) assert.equal(p.d.phase(), 'play', p.name)
  r.tick(1_000)
  for (const p of [host, fast, slow]) assert.equal(p.d.phase(), 'over', p.name)
})

test('duel: "start" xabari yo‘qolsa yoki o‘yinchi kech kirsa — holat qayta yetib keladi', () => {
  const r = room()
  const host = r.join('host', { host: true })
  const a = r.join('a')
  r.drop.on = true; host.d.start(qs, 60); r.drop.on = false
  assert.equal(a.d.phase(), 'wait')
  r.tick(3000) // xona egasining davriy holat xabari
  assert.notEqual(a.d.phase(), 'wait')
  r.tick(20_000)
  const late = r.join('late') // o'yin ketayotganda kirdi → sync
  assert.equal(late.d.phase(), 'play')
  assert.equal(late.d.state.game.g, host.d.state.game.g)
  assert.ok(Math.abs(late.d.endAt() - host.d.endAt()) < 50, 'tugash vaqti bir xil')
})

test('duel: ballar jonli almashinadi, hamma tugatsa o‘yin tugaydi', () => {
  const r = room()
  const host = r.join('host', { host: true }); const a = r.join('a', { skew: 30_000 })
  host.d.start(qs, 60); r.tick(LEAD_MS)
  for (let k = 0; k < 10; k++) { host.d.answer(k % 2 === 0); a.d.answer(true); r.tick(500) }
  assert.equal(host.d.state.scores.a.score, 10)
  assert.equal(a.d.state.scores.host.score, 5)
  const peers = [host.me, a.me]
  assert.equal(host.d.allDone(peers), true)
  assert.equal(a.d.allDone(peers), true)
  assert.equal(a.d.answer(true), false, 'tugatgandan keyin ortiqcha javob qabul qilinmaydi')
})

test('duel: oldingi o‘yinning kechikkan bali yangi o‘yinga aralashmaydi', () => {
  const r = room()
  const host = r.join('host', { host: true }); const a = r.join('a')
  host.d.start(qs, 60); const oldG = host.d.state.game.g
  r.tick(70_000)
  host.d.start(qs, 60)
  host.d.handle({ t: 'score', g: oldG, id: 'a', by: 'a', score: 9, answered: 10, finished: true })
  assert.equal(host.d.state.scores.a, undefined)
  assert.equal(host.d.allDone([host.me, a.me]), false)
})

test('duel: tugagan o‘yin holati kech kelganlarga qayta ko‘rsatilmaydi, o‘yindan oldin javob yo‘q', () => {
  const r = room()
  const host = r.join('host', { host: true })
  host.d.start(qs, 60)
  assert.equal(host.d.answer(true), false) // hali sanoq
  r.tick(LEAD_MS + 61_000)
  const late = r.join('late')
  assert.equal(late.d.phase(), 'wait')
})
