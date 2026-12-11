import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as E from '../src/lib/engine.js'

const u = (role, frame = 'none', avatar = 'default') => ({ id: 'x', role, frame, avatar, coins: 2000, streakFreezes: 0 })

test('avatar to‘plamlari: oddiy va noyobdan bir nechta ko‘rinish, id lar noyob', () => {
  const ids = E.AVATARS.map((a) => a.id)
  assert.equal(new Set(ids).size, ids.length)
  assert.ok(E.AVATARS.filter((a) => a.tier === 'basic').length >= 5)
  assert.ok(E.AVATARS.filter((a) => a.tier === 'epic').length >= 5)
  for (const a of E.AVATARS) if (a.tier !== 'free') assert.match(a.id, a.tier === 'basic' ? /^b-[a-z]{2,20}$/ : /^e-[a-z]{2,20}$/)
})

test('adminga hammasi ochiq, o‘quvchiga faqat sotib olgani', () => {
  for (const a of E.AVATARS) assert.equal(E.avatarUnlocked(u('admin'), a), true, a.id)
  assert.equal(E.avatarUnlocked(u('student'), 'b-fox'), false)
  assert.equal(E.avatarUnlocked(u('student', 'basic'), 'b-fox'), true)
  assert.equal(E.avatarUnlocked(u('student', 'basic'), 'e-dragon'), false)
  assert.equal(E.avatarUnlocked(u('student', 'epic'), 'b-fox'), true)
  assert.equal(E.avatarUnlocked(u('teacher', 'none'), 'e-crown'), false)
})

test('avatarOf: tanlangan ochiq bo‘lsa — o‘sha, aks holda ramkaga mos', () => {
  assert.equal(E.avatarOf(u('admin', 'none', 'e-galaxy')).id, 'e-galaxy')
  assert.equal(E.avatarOf(u('student', 'none', 'e-galaxy')).id, 'initials')
  assert.equal(E.avatarOf(u('student', 'epic', 'initials')).id, 'initials')
  assert.equal(E.avatarOf(u('student', 'epic')).tier, 'epic')
  assert.equal(E.avatarOf(u('student', 'basic', 'b-owl')).id, 'b-owl')
})

test('noyob bor odam oddiyni olsa ramka pasaymaydi', () => {
  const r = E.buy(u('student', 'epic'), [], 'avatar')
  assert.equal(r.profile.frame, 'epic')
})

test('server avatarni tekshiradi va reyting avatarni qaytaradi', () => {
  const sql = readFileSync(new URL('../supabase/migrations/0009_avatars.sql', import.meta.url), 'utf8')
  assert.match(sql, /new\.avatar := old\.avatar/)
  assert.match(sql, /frame <> 'epic' then 'basic'/)
  assert.match(sql, /frame text, avatar text, level int/)
})

test('tiklash skripti 0008–0010 ni o‘z ichiga oladi va idempotent', () => {
  const sql = readFileSync(new URL('../supabase/repair_and_update.sql', import.meta.url), 'utf8')
  for (const m of ['_award_core', 'create function public.leaderboard', 'admin_set_login', 'create table if not exists public.daily_stats']) assert.ok(sql.includes(m), m)
  assert.doesNotMatch(sql, /^create table public\./m)
  assert.doesNotMatch(sql, /^create index on /m)
})
