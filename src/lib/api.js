// Ma'lumotlar qatlami. VITE_SUPABASE_URL va VITE_SUPABASE_ANON_KEY berilsa — Supabase (haqiqiy backend),
// aks holda — brauzerdagi oflayn demo (localStorage). Ikkalasi ham bir xil interfeysga ega.
import { createClient } from '@supabase/supabase-js'
import * as E from './engine.js'
import { buildSeed, DEMO_PASSWORD } from './seed.js'
import { reviewWriting } from './localAi.js'
import { buildLocal, fromServer, localTimeline, deviceOf } from './stats.js'

const URL_ = import.meta.env.VITE_SUPABASE_URL
const KEY_ = import.meta.env.VITE_SUPABASE_ANON_KEY
export const MODE = URL_ && KEY_ ? 'supabase' : 'demo'

// ───────────────────────── Oflayn demo ─────────────────────────
const LS = 'coolenglish-db-v1'
const SESSION = 'coolenglish-session'
function load() {
  try { const raw = localStorage.getItem(LS); if (raw) return JSON.parse(raw) } catch (e) {}
  const db = buildSeed(); save(db); return db
}
function save(db) { try { localStorage.setItem(LS, JSON.stringify(db)) } catch (e) {} }
const pub = (u) => { if (!u) return null; const { password, ...rest } = u; return rest }

// Liga botlari: guruhni 30 kishigacha to'ldiradi, XP haftaning kuniga qarab o'sadi (barqaror)
const BOT_NAMES = ['Ali', 'Bekzod', 'Charos', 'Diyor', 'Elyor', 'Farida', 'G‘ayrat', 'Hilola', 'Iroda', 'Javohir', 'Komil', 'Laylo', 'Mirjalol', 'Nodira', 'Oybek', 'Parizoda', 'Qodir', 'Rayhona', 'Sanjar', 'Tohir', 'Umida', 'Vohid', 'Xurshida', 'Yusuf', 'Zilola', 'Asal', 'Behruz', 'Dildora', 'Eldor', 'Fazliddin']
function botXp(seed, week, tier, daysIn) {
  let s = 0; for (const c of seed + week + tier) s = (s * 31 + c.charCodeAt(0)) % 100000
  const daily = 15 + (s % 70) * (0.6 + tier * 0.15)
  return Math.round(daily * daysIn * (0.8 + ((s >> 3) % 40) / 100))
}

function localLeague(db, me, week = E.weekStart(E.dayOf())) {
  const band = E.bandFor(me)
  const daysIn = Math.min(7, E.dayDiff(E.dayOf(), week) + 1)
  const real = db.users.filter((u) => E.EARNS_XP(u.role) && E.bandFor(u) === band && (u.leagueTier || 1) === (me.leagueTier || 1))
    .map((u) => ({ id: u.id, name: u.fullName, xp: u.weekKey === week ? u.weekXp : 0, me: u.id === me.id, frame: u.frame, avatar: u.avatar, role: u.role }))
  const bots = BOT_NAMES.slice(0, Math.max(0, E.LEAGUE_SIZE - real.length)).map((n, i) => ({ id: 'bot' + i, name: n, xp: botXp(n, week, String(me.leagueTier), daysIn), bot: true }))
  return [...real, ...bots].sort((a, b) => b.xp - a.xp).slice(0, E.LEAGUE_SIZE).map((r, i) => ({ ...r, rank: i + 1, zone: E.zoneOf(me.leagueTier, i + 1) }))
}

const demo = {
  async session() { const id = localStorage.getItem(SESSION); if (!id) return null; const db = load(); return pub(this._tick(db, id)) },
  _tick(db, id) {
    // Kirishda: streakni sinxronlash va o'tgan hafta ligasini yakunlash
    const i = db.users.findIndex((u) => u.id === id); if (i < 0) return null
    let u = E.syncStreak(db.users[i], E.dayOf())
    const wk = E.weekStart(E.dayOf())
    if (E.EARNS_XP(u.role) && u.weekKey && u.weekKey !== wk) {
      const board = localLeague(db, u, u.weekKey).map((r) => (r.me ? r : { ...r, xp: r.bot ? botXp(r.name, u.weekKey, String(u.leagueTier), 7) : r.xp }))
      board.sort((a, b) => b.xp - a.xp)
      const rank = board.findIndex((r) => r.me) + 1
      const s = E.settleWeek(u, rank)
      u = { ...s.profile, weekKey: wk, weekXp: 0, lastWeek: { rank, zone: s.zone, reward: s.reward, tier: db.users[i].leagueTier } }
    }
    db.users[i] = u; save(db); return u
  },
  async signIn(login, password) {
    const db = load(); const l = login.trim().toLowerCase()
    const u = db.users.find((x) => (x.login || x.email.split('@')[0]).toLowerCase() === l || x.email.toLowerCase() === l)
    if (!u || u.password !== password) throw new Error('Login yoki parol noto‘g‘ri')
    localStorage.setItem(SESSION, u.id); const out = pub(this._tick(db, u.id)); this.trackVisit('login'); return out
  },
  // Kirishlar jurnali (Statistika uchun): login — har safar, visit — 30 daqiqada 1 marta
  async trackVisit(kind = 'visit') {
    const db = load(); const id = localStorage.getItem(SESSION); if (!id) return
    db.logins = db.logins || []
    const now = Date.now()
    const mine = db.logins.filter((l) => l.userId === id)
    if (kind === 'visit' && mine.some((l) => now - new Date(l.at) < 30 * 60e3)) return
    if (kind === 'login' && mine.some((l) => l.kind === 'login' && now - new Date(l.at) < 60e3)) return
    db.logins.push({ id: crypto.randomUUID(), userId: id, kind: kind === 'login' ? 'login' : 'visit', device: deviceOf(globalThis.navigator?.userAgent), at: new Date().toISOString() })
    if (db.logins.length > 5000) db.logins = db.logins.slice(-5000)
    save(db)
  },
  async demoSignIn(email) { return this.signIn(email, DEMO_PASSWORD) },
  async needsBootstrap() { return false },
  async bootstrapAdmin() { throw new Error('Demo rejimda admin bor') },
  async adminCreateUser({ login, password, fullName, role, grade, classId }) {
    const db = load(); const l = login.trim().toLowerCase()
    if (!/^[a-z0-9._-]{3,32}$/.test(l)) throw new Error('Login 3–32 belgi: lotin harflari, raqam, . _ -')
    if (password.length < 6) throw new Error('Parol kamida 6 belgi')
    if (db.users.some((x) => (x.login || x.email.split('@')[0]).toLowerCase() === l)) throw new Error('Bu login band')
    const cls = db.classes.find((c) => c.id === classId)
    const u = { id: crypto.randomUUID(), login: l, email: l + '@zis.local', password, fullName, role, grade: role === 'student' ? (cls ? cls.grade : +grade) : null, classId: cls ? cls.id : null, xp: 0, coins: 0, level: 0, streakCount: 0, streakLastDay: null, streakFreezes: 0, leagueTier: 1, frame: 'none', badges: [], weekKey: null, weekXp: 0, parentCode: Math.random().toString(36).slice(2, 10).toUpperCase(), createdAt: new Date().toISOString() }
    db.users.push(u); save(db); return { ok: true, id: u.id }
  },
  async adminUpdateUser(uid, { fullName, login, grade, classId }) {
    const db = load(); const u = db.users.find((x) => x.id === uid); if (!u) throw new Error('Foydalanuvchi topilmadi')
    const name = (fullName || '').trim(); if (!name) throw new Error('Ism bo‘sh bo‘lmasin')
    const l = (login || '').trim().toLowerCase()
    if (!/^[a-z0-9._-]{3,32}$/.test(l)) throw new Error('Login 3–32 belgi: lotin harflari, raqam, . _ -')
    if (db.users.some((x) => x.id !== uid && (x.login || x.email.split('@')[0]).toLowerCase() === l)) throw new Error('Bu login band')
    const cls = db.classes.find((c) => c.id === classId)
    u.fullName = name; u.login = l
    if (u.role === 'student') { u.grade = cls ? cls.grade : (+grade || null); u.classId = cls ? cls.id : null }
    save(db); return pub(u)
  },
  async adminSetPassword(uid, password) { if (password.length < 6) throw new Error('Parol kamida 6 belgi'); const db = load(); db.users.find((x) => x.id === uid).password = password; save(db) },
  async adminDeleteUser(uid) { const db = load(); if (uid === localStorage.getItem(SESSION)) throw new Error('O‘zingizni o‘chira olmaysiz'); db.users = db.users.filter((x) => x.id !== uid); save(db) },
  async signOut() { localStorage.removeItem(SESSION) },
  async newsRead() { return [] }, // demo'da belgilar brauzerning o'zida (lib/news.js)
  async saveNewsRead() {},
  async setAvatar(id) {
    const db = load(); const u = db.users.find((x) => x.id === localStorage.getItem(SESSION))
    if (!E.avatarUnlocked(u, id)) throw new Error('Bu avatar hali ochilmagan — do‘kondan oling')
    u.avatar = id; save(db); return pub(u)
  },
  async updateProfile(patch) { const db = load(); const id = localStorage.getItem(SESSION); const u = db.users.find((x) => x.id === id); Object.assign(u, { fullName: patch.fullName ?? u.fullName }); save(db); return pub(u) },
  // O'z faolligim (faollik xaritasi va yutuqlar uchun): oxirgi `days` kun
  async myActivity(days = 365) { const db = load(); const id = localStorage.getItem(SESSION); const from = Date.now() - days * 864e5; return db.logs.filter((l) => l.userId === id && Date.parse(l.at) >= from).map(({ activity, accuracy, xp, at }) => ({ activity, accuracy, xp, at })) },
  // Tugatilgan dars/mashqlar (ref shu prefiks bilan boshlanadi): boshqa qurilma yoki manzilda belgilarni tiklash uchun
  async doneRefs(prefix) { const db = load(); const id = localStorage.getItem(SESSION); return db.logs.filter((l) => l.userId === id && l.activity === 'lesson' && l.ref?.startsWith(prefix)).map(({ ref, accuracy }) => ({ ref, accuracy })) },
  async daily() { const db = load(); const id = localStorage.getItem(SESSION); const d = db.daily[id]; return d && d.day === E.dayOf() ? d : E.newDaily(E.dayOf()) },
  async award(input) {
    if (E.ACTIVITIES[input.activity]?.staff) return { ok: false, reason: 'Bu faoliyat avtomatik yoziladi' }
    return this._award(localStorage.getItem(SESSION), input)
  },
  _award(id, input) {
    const db = load(); const i = db.users.findIndex((u) => u.id === id)
    if (i < 0 || !E.EARNS_XP(db.users[i].role)) return { ok: false, reason: 'Bu rol uchun ball yozilmaydi' }
    const out = E.award(db.users[i], db.daily[id], input)
    db.users[i] = out.profile; db.daily[id] = out.daily
    if (out.result.ok) db.logs.push({ id: crypto.randomUUID(), userId: id, activity: input.activity, topic: input.topic || null, ref: input.ref || null, accuracy: input.accuracy ?? 1, xp: out.result.xp, coins: out.result.coins, at: new Date().toISOString() })
    save(db); return { ...out.result, profile: pub(out.profile) }
  },
  async reviewWord(key, correct) { const db = load(); const id = localStorage.getItem(SESSION); db.reviews[id] = db.reviews[id] || {}; db.reviews[id][key] = E.srsNext(db.reviews[id][key], correct, E.dayOf()); save(db) },
  async reviews() { const db = load(); return db.reviews[localStorage.getItem(SESSION)] || {} },
  async buy(itemId) {
    const db = load(); const id = localStorage.getItem(SESSION); const i = db.users.findIndex((u) => u.id === id)
    const r = E.buy(db.users[i], db.purchases.filter((p) => p.userId === id), itemId)
    if (r.error) return { ok: false, reason: r.error }
    db.users[i] = r.profile; db.purchases.push(r.purchase); save(db); return { ok: true, status: r.purchase.status, profile: pub(r.profile) }
  },
  async purchases() { const db = load(); const id = localStorage.getItem(SESSION); return db.purchases.filter((p) => p.userId === id) },
  async repairStreak() { const db = load(); const id = localStorage.getItem(SESSION); const i = db.users.findIndex((u) => u.id === id); const r = E.repairStreak(db.users[i]); if (r.error) return { ok: false, reason: r.error }; db.users[i] = r.profile; save(db); return { ok: true, profile: pub(r.profile) } },
  async league() { const db = load(); const me = db.users.find((u) => u.id === localStorage.getItem(SESSION)); return { tier: me.leagueTier || 1, band: E.bandFor(me), rows: localLeague(db, me), weekStart: E.weekStart(E.dayOf()) } },
  async leaderboard({ scope = 'all', period = 'week', limit = 50 } = {}) {
    const db = load(); const wk = E.weekStart(E.dayOf())
    return { rows: E.rankBoard(db.users.map((u) => ({ id: u.id, name: u.fullName, role: u.role, grade: u.grade, frame: u.frame, avatar: u.avatar, level: u.level || 0, xp: period === 'all' ? (u.xp || 0) : (u.weekKey === wk ? u.weekXp || 0 : 0) })), { scope, limit, me: localStorage.getItem(SESSION) }) }
  },
  async joinClass(code) { const db = load(); const c = db.classes.find((x) => x.joinCode === code.trim().toUpperCase()); if (!c) return { ok: false, reason: 'Kod topilmadi' }; const u = db.users.find((x) => x.id === localStorage.getItem(SESSION)); u.classId = c.id; u.grade = c.grade; save(db); return { ok: true, class: c.name, profile: pub(u) } },
  async linkChild(code) { const db = load(); const s = db.users.find((x) => x.role === 'student' && x.parentCode === code.trim().toUpperCase()); if (!s) return { ok: false, reason: 'Kod topilmadi' }; const pid = localStorage.getItem(SESSION); if (!db.links.some((l) => l.parentId === pid && l.studentId === s.id)) db.links.push({ parentId: pid, studentId: s.id }); save(db); return { ok: true, name: s.fullName } },
  async myClass() { const db = load(); const u = db.users.find((x) => x.id === localStorage.getItem(SESSION)); return db.classes.find((c) => c.id === u.classId) || null },
  async homeworkForMe() { const db = load(); const u = db.users.find((x) => x.id === localStorage.getItem(SESSION)); return db.homework.filter((h) => h.classId === u.classId).map((h) => ({ ...h, done: db.submissions.find((s) => s.homeworkId === h.id && s.userId === u.id) })) },
  async submitHomework(hid, score) { const db = load(); const uid = localStorage.getItem(SESSION); if (!db.submissions.some((s) => s.homeworkId === hid && s.userId === uid)) db.submissions.push({ homeworkId: hid, userId: uid, score, at: new Date().toISOString() }); save(db) },
  // O'qituvchi
  async teacherClasses() { const db = load(); const me = localStorage.getItem(SESSION); const meU = db.users.find((u) => u.id === me); return db.classes.filter((c) => c.teacherId === me || meU.role === 'admin').map((c) => ({ ...c, students: db.users.filter((u) => u.classId === c.id).length })) },
  async classData(classId) {
    const db = load(); const students = db.users.filter((u) => u.classId === classId)
    const ids = new Set(students.map((s) => s.id)); const logs = db.logs.filter((l) => ids.has(l.userId))
    const today = E.dayOf()
    return {
      students: students.map((s) => ({ ...pub(s), activeToday: logs.some((l) => l.userId === s.id && E.dayOf(new Date(l.at)) === today) })),
      logs, homework: db.homework.filter((h) => h.classId === classId), submissions: db.submissions.filter((s) => ids.has(s.userId)),
      pending: db.purchases.filter((p) => ids.has(p.userId) && p.status === 'pending').map((p) => ({ ...p, studentName: students.find((s) => s.id === p.userId)?.fullName })),
    }
  },
  async createHomework(h) {
    const db = load(); const me = localStorage.getItem(SESSION); const row = { id: crypto.randomUUID(), createdBy: me, createdAt: new Date().toISOString(), ...h }
    db.homework.push(row); save(db)
    const xp = this._award(me, { activity: 'teach_homework', ref: 'hw-' + row.id, topic: h.topic })
    return { ...row, xpAward: xp }
  },
  async decidePurchase(pid, approve) {
    const db = load(); const p = db.purchases.find((x) => x.id === pid); if (!p || p.status !== 'pending') return
    p.status = approve ? 'approved' : 'rejected'; if (!approve) { const u = db.users.find((x) => x.id === p.userId); u.coins += p.price }
    save(db); return this._award(localStorage.getItem(SESSION), { activity: 'teach_review', ref: 'pu-' + pid })
  },
  async createClass({ name, grade }) { const db = load(); const c = { id: crypto.randomUUID(), name, grade: +grade, teacherId: localStorage.getItem(SESSION), joinCode: Math.random().toString(36).slice(2, 8).toUpperCase() }; db.classes.push(c); save(db); return c },
  // Ota-ona
  async children() { const db = load(); const pid = localStorage.getItem(SESSION); return db.links.filter((l) => l.parentId === pid).map((l) => pub(db.users.find((u) => u.id === l.studentId))).filter(Boolean) },
  async childReport(cid) { const db = load(); const c = db.users.find((u) => u.id === cid); return { child: pub(c), logs: db.logs.filter((l) => l.userId === cid), homework: db.homework.filter((h) => h.classId === c.classId).map((h) => ({ ...h, done: db.submissions.find((s) => s.homeworkId === h.id && s.userId === cid) })), mocks: db.mocks.filter((m) => m.userId === cid) } },
  // Admin
  async allUsers() { return load().users.map(pub) },
  async setRole(uid, role) { const db = load(); db.users.find((u) => u.id === uid).role = role; save(db) },
  async allClasses() { return load().classes },
  async adminStats(days = 30) { return fromServer(buildLocal(load(), days)) },
  async userTimeline(uid) { return localTimeline(load(), uid) },
  async stats() { const db = load(); const today = E.dayOf(); return { users: db.users.length, students: db.users.filter((u) => u.role === 'student').length, activeToday: new Set(db.logs.filter((l) => E.dayOf(new Date(l.at)) === today).map((l) => l.userId)).size, lessons: db.logs.length, pending: db.purchases.filter((p) => p.status === 'pending').length } },
  async resetDemo() { localStorage.removeItem(LS); localStorage.removeItem(SESSION) },
  // Imtihon
  async mocks() { const db = load(); return db.mocks.filter((m) => m.userId === localStorage.getItem(SESSION)) },
  async saveMock(m) { const db = load(); const row = { id: crypto.randomUUID(), userId: localStorage.getItem(SESSION), at: new Date().toISOString(), ...m }; db.mocks.push(row); save(db); return row },
  async tts() { throw new Error('Diktor ovozlari faqat Supabase rejimida yaratiladi') },
  async examResultsFor(ids) { const db = load(); const set = new Set(ids); return (db.examResults || []).filter((r) => set.has(r.userId)).sort((a, b) => b.at.localeCompare(a.at)) },
  // IELTS / CEFR natijalari (Supabase rejimida — exam_results jadvali)
  async examResults(exam) { const db = load(); const id = localStorage.getItem(SESSION); return (db.examResults || []).filter((r) => r.userId === id && (!exam || r.exam === exam)).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 50) },
  async saveExamResult(r) { const db = load(); db.examResults = db.examResults || []; const row = { id: crypto.randomUUID(), userId: localStorage.getItem(SESSION), at: new Date().toISOString(), details: {}, ...r }; db.examResults.push(row); save(db); return row },
  // Shaxsiy lug'at: o'qish paytida belgilangan so'zlar
  async myWords() { const db = load(); return ((db.myWords || {})[localStorage.getItem(SESSION)] || []) },
  async addMyWords(list) {
    const db = load(); const id = localStorage.getItem(SESSION); if (!id) throw new Error('Lug‘atga yozish uchun hisobga kiring')
    db.myWords = db.myWords || {}; const mine = db.myWords[id] = db.myWords[id] || []
    for (const w of list) { const en = w.en.trim().toLowerCase(); if (en && !mine.some((x) => x.en === en)) mine.push({ en, uz: w.uz || '', def: w.def || '', at: new Date().toISOString() }) }
    save(db); return mine
  },
  async removeMyWord(en) { const db = load(); const id = localStorage.getItem(SESSION); db.myWords = db.myWords || {}; db.myWords[id] = (db.myWords?.[id] || []).filter((x) => x.en !== en); save(db) },
  // O'yin to'plamlari (Pick a Number savollari, Spin the Wheel ro'yxatlari) — faqat egasiniki
  async gameSets(owner, kind) { return (load().gameSets || []).filter((s) => s.userId === owner && s.kind === kind).map(({ id, title, data }) => ({ id, title, data })) },
  async saveGameSet(owner, kind, { id, title, data }) {
    const db = load(); db.gameSets = db.gameSets || []
    const row = { id, userId: owner, kind, title, data }; const i = db.gameSets.findIndex((s) => s.id === id)
    if (i < 0) db.gameSets.push(row); else db.gameSets[i] = row
    save(db)
  },
  async removeGameSet(id) { const db = load(); db.gameSets = (db.gameSets || []).filter((s) => s.id !== id); save(db) },
  // Spelling ro'yxatlari: hammaga ochiq (0014_spelling_sets.sql)
  async spellingSets() { return (load().gameSets || []).filter((s) => s.kind === 'spelling').map(({ id, userId, title, data }) => ({ id, userId, title, data })) },
  async aiReview(kind, payload) {
    const result = kind === 'writing' ? reviewWriting(payload.text, payload.minWords) : payload.result
    const db = load(); db.aiReviews.push({ id: crypto.randomUUID(), userId: localStorage.getItem(SESSION), kind, input: payload.text, result, at: new Date().toISOString() }); save(db)
    return result
  },
}

// ───────────────────────── Supabase ─────────────────────────
export const sb = MODE === 'supabase' ? createClient(URL_, KEY_) : null
const camel = (o) => o && Object.fromEntries(Object.entries(o).map(([k, v]) => [k.replace(/_([a-z0-9])/g, (_, c) => c.toUpperCase()), v]))
const must = ({ data, error }) => { if (error) throw new Error(error.message); return data }
async function uid() { const { data } = await sb.auth.getUser(); return data.user?.id }
async function me() { const id = await uid(); if (!id) return null; const p = must(await sb.from('profiles').select('*').eq('id', id).single()); return { ...camel(p), streakLost: p.streak_lost_count } }

const live = {
  async session() { return me() },
  async signIn(login, password) {
    const l = login.trim().toLowerCase()
    const { error } = await sb.auth.signInWithPassword({ email: l.includes('@') ? l : l + '@zis.local', password })
    if (error) throw new Error(error.message.includes('Invalid') ? 'Login yoki parol noto‘g‘ri' : error.message)
    this.trackVisit('login')
    return me()
  },
  // 0011_stats.sql qo'llanmagan bo'lsa jim o'tadi
  async trackVisit(kind = 'visit') { try { await sb.rpc('log_visit', { p_kind: kind, p_device: deviceOf(globalThis.navigator?.userAgent) }) } catch (e) {} },
  async demoSignIn() { throw new Error('Supabase rejimida demo hisoblar yo‘q') },
  async needsBootstrap() { const { data } = await sb.rpc('needs_bootstrap'); return !!data },
  async bootstrapAdmin({ login, password, fullName }) {
    const r = must(await sb.rpc('bootstrap_admin', { p_login: login, p_password: password, p_name: fullName }))
    if (!r.ok) throw new Error(r.reason)
    return this.signIn(login, password)
  },
  async adminCreateUser({ login, password, fullName, role, grade, classId }) {
    return must(await sb.rpc('admin_create_user', { p_login: login, p_password: password, p_name: fullName, p_role: role, p_grade: role === 'student' && grade ? +grade : null, p_class: classId || null }))
  },
  // Ism, sinf va guruh — to'g'ridan-to'g'ri (admin RLS ruxsati bor); login — 0010 dagi admin_set_login orqali
  async adminUpdateUser(uid, { fullName, login, grade, classId, role, oldLogin }) {
    const name = (fullName || '').trim(); if (!name) throw new Error('Ism bo‘sh bo‘lmasin')
    const patch = { full_name: name }
    if (role === 'student') {
      let g = +grade || null
      if (classId) g = must(await sb.from('classes').select('grade').eq('id', classId).single()).grade
      Object.assign(patch, { grade: g, class_id: classId || null })
    }
    must(await sb.from('profiles').update(patch).eq('id', uid))
    const l = (login || '').trim().toLowerCase()
    if (l && l !== (oldLogin || '').toLowerCase()) {
      const { error } = await sb.rpc('admin_set_login', { p_user: uid, p_login: l })
      if (error) throw new Error(/admin_set_login/.test(error.message) ? 'Ism va sinf saqlandi. Loginni o‘zgartirish uchun serverga 0010 SQL qo‘llanishi kerak.' : error.message)
    }
  },
  async adminSetPassword(uid, password) { must(await sb.rpc('admin_set_password', { p_user: uid, p_password: password })) },
  async adminDeleteUser(uid) { must(await sb.rpc('admin_delete_user', { p_user: uid })) },
  async signOut() { await sb.auth.signOut() },
  // O'qilgan yangiliklar hisobning o'zida (auth user_metadata) turadi: jadval va SQL kerak emas, boshqa qurilmada ham ko'rinadi
  async newsRead() { const r = must(await sb.auth.getUser()).user?.user_metadata?.news_read; return Array.isArray(r) ? r : [] },
  async saveNewsRead(ids) { must(await sb.auth.updateUser({ data: { news_read: ids } })) },
  async setAvatar(id) {
    const p = await me(); if (!E.avatarUnlocked(p, id)) throw new Error('Bu avatar hali ochilmagan — do‘kondan oling')
    must(await sb.from('profiles').update({ avatar: id }).eq('id', p.id)); return me()
  },
  async updateProfile(patch) { must(await sb.from('profiles').update({ full_name: patch.fullName }).eq('id', await uid())); return me() },
  async daily() { const d = (await sb.from('daily_stats').select('*').eq('user_id', await uid()).eq('day', E.dayOf()).maybeSingle()).data; return d ? { day: d.day, xp: d.xp, coins: d.coins, counts: d.counts, refRuns: d.ref_runs, questsClaimed: d.quests_claimed } : E.newDaily(E.dayOf()) },
  // RLS: o'quvchi faqat o'z yozuvlarini o'qiydi (log_read)
  async myActivity(days = 365) {
    const id = await uid(); if (!id) return []
    const rows = must(await sb.from('activity_log').select('activity, accuracy, xp, created_at').eq('user_id', id).gte('created_at', new Date(Date.now() - days * 864e5).toISOString()).order('created_at', { ascending: false }).limit(5000))
    return rows.map((r) => ({ activity: r.activity, accuracy: r.accuracy, xp: r.xp, at: r.created_at }))
  },
  // Tugatilgan dars/mashqlar — faqat o'qish; sahifalab, chunki server bir so'rovda ko'pi bilan 1000 qator beradi
  async doneRefs(prefix) {
    const id = await uid(); if (!id) return []
    const out = []
    for (let from = 0; ; from += 1000) {
      const rows = must(await sb.from('activity_log').select('ref, accuracy').eq('user_id', id).eq('activity', 'lesson').like('ref', prefix + '%').order('id').range(from, from + 999))
      out.push(...rows)
      if (rows.length < 1000) return out
    }
  },
  async award({ activity, accuracy = 1, ref, topic }) { const r = must(await sb.rpc('award_activity', { p_activity: activity, p_accuracy: accuracy, p_ref: ref, p_topic: topic })); return { ...r, profile: await me() } },
  async reviewWord(key, correct) { must(await sb.rpc('review_word', { p_key: key, p_correct: correct })) },
  async reviews() { const rows = must(await sb.from('word_reviews').select('*').eq('user_id', await uid())); return Object.fromEntries(rows.map((r) => [r.word_key, { box: r.box, due: r.due, wrong: r.wrong_count }])) },
  async buy(itemId) { const r = must(await sb.rpc('buy_item', { p_item: itemId })); return { ...r, profile: await me() } },
  async purchases() { return must(await sb.from('purchases').select('*').eq('user_id', await uid())).map((p) => ({ ...camel(p), at: p.created_at })) },
  async repairStreak() { const r = must(await sb.rpc('repair_streak')); return { ...r, profile: await me() } },
  async league() {
    const p = await me(); const wk = E.weekStart(E.dayOf())
    const mine = (await sb.from('league_weeks').select('group_no').eq('week_start', wk).eq('user_id', p.id).maybeSingle()).data
    const rows = must(await sb.from('league_board').select('*').eq('week_start', wk).eq('band', E.bandFor(p)).eq('tier', p.leagueTier).eq('group_no', mine?.group_no || 1).order('xp', { ascending: false }).limit(30))
    return { tier: p.leagueTier, band: E.bandFor(p), weekStart: wk, rows: rows.map((r, i) => ({ id: r.user_id, name: r.full_name, xp: r.xp, me: r.user_id === p.id, frame: r.frame, avatar: r.avatar, rank: i + 1, zone: E.zoneOf(p.leagueTier, i + 1) })) }
  },
  // Umumiy reyting (0008_staff_xp.sql). Migratsiya hali qo'llanmagan bo'lsa — liga jadvalidan zaxira
  async leaderboard({ scope = 'all', period = 'week', limit = 50 } = {}) {
    const meId = await uid()
    const { data, error } = await sb.rpc('leaderboard', { p_scope: scope, p_period: period, p_limit: limit })
    if (!error) return { rows: data.map((r) => ({ id: r.user_id, name: r.full_name, role: r.role, grade: r.grade, frame: r.frame, avatar: r.avatar, level: r.level, xp: r.xp, rank: Number(r.rank), me: r.is_me })) }
    const rows = must(await sb.from('league_board').select('*').eq('week_start', E.weekStart(E.dayOf())).order('xp', { ascending: false }).limit(200))
    return { rows: E.rankBoard(rows.map((r) => ({ id: r.user_id, name: r.full_name, role: r.band === 'staff' ? 'teacher' : 'student', frame: r.frame, xp: r.xp })), { scope, limit, me: meId }), fallback: true }
  },
  async joinClass(code) { const r = must(await sb.rpc('join_class', { p_code: code })); return { ...r, profile: await me() } },
  async linkChild(code) { return must(await sb.rpc('link_child', { p_code: code })) },
  async myClass() { const p = await me(); if (!p.classId) return null; return camel(must(await sb.from('classes').select('*').eq('id', p.classId).single())) },
  async homeworkForMe() { const p = await me(); if (!p.classId) return []; const hw = must(await sb.from('homework').select('*').eq('class_id', p.classId)); const subs = must(await sb.from('homework_submissions').select('*').eq('user_id', p.id)); return hw.map((h) => ({ ...camel(h), done: subs.find((s) => s.homework_id === h.id) })) },
  async submitHomework(hid, score) { must(await sb.from('homework_submissions').upsert({ homework_id: hid, user_id: await uid(), score })) },
  async teacherClasses() { const p = await me(); let q = sb.from('classes').select('*, profiles!profiles_class_id_fkey(count)'); if (p.role !== 'admin') q = q.eq('teacher_id', p.id); return must(await q).map((c) => ({ ...camel(c), students: c.profiles?.[0]?.count || 0 })) },
  async classData(classId) {
    const students = must(await sb.from('profiles').select('*').eq('class_id', classId)).map(camel)
    const ids = students.map((s) => s.id)
    const logs = ids.length ? must(await sb.from('activity_log').select('*').in('user_id', ids).gte('created_at', new Date(Date.now() - 30 * 864e5).toISOString())).map((l) => ({ ...camel(l), at: l.created_at })) : []
    const homework = must(await sb.from('homework').select('*').eq('class_id', classId)).map(camel)
    const submissions = ids.length ? must(await sb.from('homework_submissions').select('*').in('user_id', ids)).map(camel) : []
    const pending = ids.length ? must(await sb.from('purchases').select('*').in('user_id', ids).eq('status', 'pending')).map((p) => ({ ...camel(p), studentName: students.find((s) => s.id === p.user_id)?.fullName })) : []
    const today = E.dayOf()
    return { students: students.map((s) => ({ ...s, activeToday: logs.some((l) => l.userId === s.id && E.dayOf(new Date(l.at)) === today) })), logs, homework, submissions, pending }
  },
  async createHomework(h) { return camel(must(await sb.from('homework').insert({ class_id: h.classId, title: h.title, topic: h.topic, due: h.due, auto: !!h.auto, created_by: await uid() }).select().single())) },
  async decidePurchase(pid, approve) { must(await sb.rpc('decide_purchase', { p_id: pid, p_approve: approve })) },
  async createClass({ name, grade }) { return camel(must(await sb.from('classes').insert({ name, grade: +grade, teacher_id: await uid() }).select().single())) },
  async children() { const links = must(await sb.from('parent_links').select('student_id').eq('parent_id', await uid())); if (!links.length) return []; return must(await sb.from('profiles').select('*').in('id', links.map((l) => l.student_id))).map(camel) },
  async childReport(cid) {
    const child = camel(must(await sb.from('profiles').select('*').eq('id', cid).single()))
    const logs = must(await sb.from('activity_log').select('*').eq('user_id', cid).gte('created_at', new Date(Date.now() - 30 * 864e5).toISOString())).map((l) => ({ ...camel(l), at: l.created_at }))
    const hw = child.classId ? must(await sb.from('homework').select('*').eq('class_id', child.classId)) : []
    const subs = must(await sb.from('homework_submissions').select('*').eq('user_id', cid))
    const mocks = must(await sb.from('mock_results').select('*').eq('user_id', cid)).map((m) => ({ ...camel(m), at: m.created_at }))
    return { child, logs, homework: hw.map((h) => ({ ...camel(h), done: subs.find((s) => s.homework_id === h.id) })), mocks }
  },
  async allUsers() { return must(await sb.from('profiles').select('*').order('created_at', { ascending: false }).limit(500)).map(camel) },
  async setRole(u, role) { must(await sb.rpc('set_role', { p_user: u, p_role: role })) },
  async allClasses() { return must(await sb.from('classes').select('*')).map(camel) },
  async stats() {
    const c = async (t, f) => { let q = sb.from(t).select('*', { count: 'exact', head: true }); if (f) q = f(q); return (await q).count || 0 }
    return { users: await c('profiles'), students: await c('profiles', (q) => q.eq('role', 'student')), activeToday: await c('daily_stats', (q) => q.eq('day', E.dayOf())), lessons: await c('activity_log'), pending: await c('purchases', (q) => q.eq('status', 'pending')) }
  },
  async resetDemo() {},
  async adminStats(days = 30) {
    const { data, error } = await sb.rpc('admin_stats', { p_days: days })
    if (error) throw new Error(/admin_stats|function/i.test(error.message) ? 'Statistika uchun serverga 0011 SQL (repair_and_update.sql) qo‘llanishi kerak.' : error.message)
    return fromServer(data)
  },
  async userTimeline(uid) { return must(await sb.rpc('admin_user_timeline', { p_user: uid, p_limit: 200 })) || [] },
  async mocks() { return must(await sb.from('mock_results').select('*').eq('user_id', await uid())).map((m) => ({ ...camel(m), at: m.created_at })) },
  async saveMock(m) { return camel(must(await sb.from('mock_results').insert({ user_id: await uid(), ...m }).select().single())) },
  // Diktor ovozlari (faqat admin): edge function "tts" yetishmayotgan mp3 larni yaratadi
  async tts(body) {
    const { data, error } = await sb.functions.invoke('tts', { body })
    if (error) { let msg = error.message; try { msg = (await error.context.json()).error || msg } catch (e) {} throw new Error(msg) }
    return data
  },
  // O'qituvchi / admin / ota-ona: o'quvchilar natijalari (RLS faqat ruxsat etilganlarini qaytaradi)
  async examResultsFor(ids) {
    if (!ids.length) return []
    return must(await sb.from('exam_results').select('*').in('user_id', ids).order('created_at', { ascending: false }).limit(1000)).map((r) => ({ ...camel(r), at: r.created_at }))
  },
  async examResults(exam) {
    let q = sb.from('exam_results').select('*').eq('user_id', await uid()).order('created_at', { ascending: false }).limit(50)
    if (exam) q = q.eq('exam', exam)
    return must(await q).map((r) => ({ ...camel(r), at: r.created_at }))
  },
  async saveExamResult({ exam, section, label, score = null, maxScore = null, band = null, level = null, details = {} }) {
    const row = must(await sb.from('exam_results').insert({ exam, section, label, score, max_score: maxScore, band, level, details }).select().single())
    return { ...camel(row), at: row.created_at }
  },
  async myWords() { const id = await uid(); if (!id) return []; return must(await sb.from('user_words').select('en, uz, def, created_at').eq('user_id', id).order('created_at', { ascending: false })).map((r) => ({ ...r, at: r.created_at })) },
  async addMyWords(list) {
    const id = await uid(); if (!id) throw new Error('Lug‘atga yozish uchun hisobga kiring')
    const rows = list.map((w) => ({ user_id: id, en: w.en.trim().toLowerCase(), uz: w.uz || '', def: w.def || '' })).filter((r) => r.en)
    must(await sb.from('user_words').upsert(rows, { onConflict: 'user_id,en', ignoreDuplicates: true }))
  },
  async removeMyWord(en) { must(await sb.from('user_words').delete().eq('user_id', await uid()).eq('en', en)) },
  // 0013_game_sets.sql. user_id aniq yoziladi: hisob almashgan bo'lsa, RLS yozuvni rad etadi
  async gameSets(owner, kind) { return must(await sb.from('game_sets').select('id, title, data').eq('user_id', owner).eq('kind', kind).order('created_at').order('id')) },
  async saveGameSet(owner, kind, { id, title, data }) { must(await sb.from('game_sets').upsert({ id, user_id: owner, kind, title, data })) },
  async removeGameSet(id) { must(await sb.from('game_sets').delete().eq('id', id)) },
  async spellingSets() { return must(await sb.from('game_sets').select('id, user_id, title, data').eq('kind', 'spelling').order('created_at').order('id')).map(({ user_id, ...r }) => ({ ...r, userId: user_id })) },
  async aiReview(kind, payload) {
    const { data, error } = await sb.functions.invoke('ai-review', { body: { kind, ...payload } })
    if (error || !data || data.error) {
      // AI kaliti sozlanmagan bo'lsa — oflayn baholovchi
      return kind === 'writing' ? reviewWriting(payload.text, payload.minWords) : payload.result
    }
    return data
  },
}

export const api = MODE === 'supabase' ? live : demo
