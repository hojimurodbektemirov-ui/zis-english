import test from 'node:test'
import assert from 'node:assert/strict'
import { dailyPlan, essayStats, naturalize, tokenDiff, fillerParts, fillerCount, SHADOW_LINES, DAILY_TASKS } from '../src/lib/ieltsLab.js'

const today = new Date(2026, 11, 26)

test('ielts lab: kunlik reja eng zaif ko‘nikmadan boshlanadi, daqiqalar chegarada', () => {
  const p = dailyPlan({ listening: 7, reading: 6.5, writing: 5, speaking: 6 }, { band: 7.5, date: '2027-01-25' }, today)
  assert.equal(p.days, 30)
  assert.equal(p.tasks[0].skill, 'writing')
  assert.ok(p.minutes >= 30 && p.minutes <= 180)
  assert.ok(p.tasks.every((t) => DAILY_TASKS[t.skill].includes(t.text)))
  const done = dailyPlan({ listening: 8, reading: 8, writing: 8, speaking: 8 }, { band: 7 }, today)
  assert.equal(done.gap, 0); assert.equal(done.minutes, 30); assert.equal(done.dated, false)
  assert.equal(dailyPlan({}, { band: 9, date: '2026-12-27' }, today).minutes, 180)
})

test('ielts lab: insho statistikasi takror va bog‘lovchilarni topadi', () => {
  const s = essayStats('However, students study. Students travel. Students work. Students rest. In conclusion, fine.')
  assert.deepEqual(s.repeats[0], ['students', 4])
  assert.deepEqual(s.linkers, ['however', 'in conclusion'])
})

test('ielts lab: tabiiyroq variant xatolarni almashtiradi, so‘z ichini buzmaydi, katta harfni saqlaydi', () => {
  const r = naturalize('In my opinion I think i have a idea, it is very good. Kids can\'t wait.', [{ bad: 'idea', good: 'plan' }])
  assert.equal(r.text, 'In my opinion, I have a plan, it is highly beneficial. Young people cannot wait.')
  assert.equal(naturalize('ideas and idea', [{ bad: 'idea', good: 'plan' }]).text, 'ideas and plan')
  assert.equal(naturalize('I have a apple').text, 'I have an apple')
  assert.equal(naturalize('a useful idea, a university, a one-day trip, a euro coin').text, 'a useful idea, a university, a one-day trip, a euro coin')
  assert.equal(naturalize('a lot of students').text, 'a lot of students')
  assert.equal(naturalize('Hello').notes.length, 0)
})

test('ielts lab: tokenDiff matnni yo‘qotmaydi', () => {
  const a = 'a lot of kids', b = 'a great deal of young people', d = tokenDiff(a, b)
  assert.equal(d.filter((x) => x.op !== 'ins').map((x) => x.t).join(''), a)
  assert.equal(d.filter((x) => x.op !== 'del').map((x) => x.t).join(''), b)
})

test('ielts lab: to‘ldiruvchi so‘zlar ajratiladi, matn to‘liq qoladi', () => {
  const t = 'um I, like, you know hiking'
  const p = fillerParts(t)
  assert.equal(p.map((x) => x.t).join(''), t)
  assert.deepEqual(p.filter((x) => x.filler).map((x) => x.t), ['um', 'like', 'you know'])
  assert.equal(fillerCount('Um I would like to talk, he is like very kind. I like it. It looks like rain.'), 2)
  assert.equal(new Set(SHADOW_LINES).size, SHADOW_LINES.length)
})
