// ZIS English o'yin qoidalari — supabase/migrations/0001_init.sql dagi server funksiyalarining
// aynan nusxasi. Oflayn (demo) rejimda shu fayl ishlaydi, Supabase rejimida server.

export const ACTIVITIES = {
  lesson:    { xp: 20,  coins: 5,  limit: Infinity, limitKey: 'lesson', label: 'Mikro-dars' },
  vocab:     { xp: 15,  coins: 4,  limit: 5,        limitKey: 'vocab',  label: 'Lug‘at mashqi' },
  duel_win:  { xp: 30,  coins: 10, limit: 10,       limitKey: 'duel',   label: 'Duel (g‘alaba)' },
  duel_loss: { xp: 10,  coins: 2,  limit: 10,       limitKey: 'duel',   label: 'Duel (mag‘lubiyat)' },
  ai:        { xp: 50,  coins: 15, limit: 3,        limitKey: 'ai',     label: 'AI Writing / Speaking' },
  mock:      { xp: 150, coins: 40, limit: 1,        limitKey: 'mock',   label: 'To‘liq Mock Test' },
  // Ustoz va adminlar uchun: o'qitish faoliyati (serverda trigger orqali yoziladi, mijoz chaqira olmaydi)
  teach_homework: { xp: 25, coins: 5, limit: 3,       limitKey: 'teach',  label: 'Uy vazifasi berildi', staff: true },
  teach_review:   { xp: 10, coins: 2, limit: 10,      limitKey: 'teach_review', label: 'Kupon / so‘rov ko‘rib chiqildi', staff: true },
}
// XP yig'adigan rollar: o'quvchi, ustoz, admin (ota-ona — yo'q)
export const EARNS_XP = (role) => role === 'student' || role === 'teacher' || role === 'admin'
export const isStaff = (role) => role === 'teacher' || role === 'admin'
export const ROLE_LABEL = { student: 'O‘quvchi', teacher: 'Ustoz', admin: 'Admin', parent: 'Ota-ona' }
export const QUEST_BONUS = { xp: 40, coins: 20 }
export const DAILY_COIN_CAP = 150
export const STREAK_MIN_XP = 20
export const MAX_FREEZES = 2

export const TIERS = [
  { id: 1, name: 'Bronza',  color: '#B4713D', promote: 10, demoteFrom: 31, rewards: [50, 30, 20] },
  { id: 2, name: 'Kumush',  color: '#8C96A8', promote: 8,  demoteFrom: 26, rewards: [80, 50, 30] },
  { id: 3, name: 'Oltin',   color: '#D9A400', promote: 6,  demoteFrom: 25, rewards: [120, 80, 50] },
  { id: 4, name: 'Platina', color: '#3AA7B8', promote: 5,  demoteFrom: 24, rewards: [180, 120, 80] },
  { id: 5, name: 'Olmos',   color: '#6D5DF5', promote: 0,  demoteFrom: 26, rewards: [250, 180, 120] },
]
export const LEAGUE_SIZE = 30

export const SHOP = [
  { id: 'freeze',    name: 'Streak Freeze (1 kunlik)', price: 80,   rule: 'freeze',   note: 'Maks. 2 ta zaxira', approval: false },
  { id: 'xp2',       name: '2x XP kuchaytirgich (15 daqiqa)', price: 60, rule: 'daily1', note: 'Kuniga 1 marta', approval: false },
  { id: 'avatar',    name: 'Oddiy avatar / profil ramkasi', price: 150, rule: 'once', note: 'Bir martalik', approval: false },
  { id: 'epic',      name: 'Noyob (Epic) avatar / animatsiyali ramka', price: 500, rule: 'once', note: 'Bir martalik', approval: false },
  { id: 'hw_coupon', name: 'Maktab kuponi: «Uy vazifasidan 1 kun ozod»', price: 800, rule: 'monthly1', note: 'Oyiga 1 marta, o‘qituvchi tasdig‘i bilan', approval: true },
  { id: 'ai_pro',    name: 'Maktab kuponi: «AI Mock Test tahlili (Pro)»', price: 300, rule: 'unlimited', note: 'Cheksiz', approval: false },
  { id: 'gift',      name: 'Real sovg‘a (daftar / ruchka / sertifikat)', price: 2500, rule: 'quarter1', note: 'Chorakda 1 marta, tasdiq bilan', approval: true },
]

// ── Avatarlar: do'kondagi «Oddiy» va «Noyob (Epic)» to'plamlari, har birida bir nechta ko'rinish ──
// tier: 'free' — hammaga; 'basic' — «Oddiy avatar» xaridi; 'epic' — «Noyob avatar» xaridi. Adminlarga hammasi ochiq.
export const AVATARS = [
  { id: 'initials', tier: 'free',  name: 'Ism harflari', bg: '#EEF0F7', fg: '#0B1020' },
  { id: 'b-fox',    tier: 'basic', name: 'Tulki',     emoji: '🦊', bg: '#FFEDD5', ring: '#F97316' },
  { id: 'b-panda',  tier: 'basic', name: 'Panda',     emoji: '🐼', bg: '#F1F5F9', ring: '#475569' },
  { id: 'b-owl',    tier: 'basic', name: 'Boyqush',   emoji: '🦉', bg: '#FEF3C7', ring: '#B45309' },
  { id: 'b-cat',    tier: 'basic', name: 'Mushuk',    emoji: '🐱', bg: '#FCE7F3', ring: '#DB2777' },
  { id: 'b-frog',   tier: 'basic', name: 'Qurbaqa',   emoji: '🐸', bg: '#DCFCE7', ring: '#16A34A' },
  { id: 'b-book',   tier: 'basic', name: 'Kitobxon',  emoji: '📚', bg: '#E0E7FF', ring: '#4338CA' },
  { id: 'e-dragon', tier: 'epic',  name: 'Ajdar',     emoji: '🐉', bg: '#052E16', glow: ['#22C55E', '#FACC15', '#22C55E'] },
  { id: 'e-unicorn',tier: 'epic',  name: 'Yakshoxli ot', emoji: '🦄', bg: '#2E1065', glow: ['#F0ABFC', '#818CF8', '#5EEAD4', '#F0ABFC'] },
  { id: 'e-crown',  tier: 'epic',  name: 'Toj',       emoji: '👑', bg: '#422006', glow: ['#FDE047', '#F59E0B', '#FFF7AE', '#FDE047'] },
  { id: 'e-rocket', tier: 'epic',  name: 'Raketa',    emoji: '🚀', bg: '#0C1A3D', glow: ['#38BDF8', '#F43F5E', '#38BDF8'] },
  { id: 'e-fire',   tier: 'epic',  name: 'Olov',      emoji: '🔥', bg: '#450A0A', glow: ['#F97316', '#EF4444', '#FDE047', '#F97316'] },
  { id: 'e-galaxy', tier: 'epic',  name: 'Galaktika', emoji: '🌌', bg: '#020617', glow: ['#A78BFA', '#22D3EE', '#F472B6', '#A78BFA'] },
  { id: 'e-diamond',tier: 'epic',  name: 'Olmos',     emoji: '💎', bg: '#083344', glow: ['#67E8F9', '#FFFFFF', '#A5B4FC', '#67E8F9'] },
]
export const AVATAR_TIER_LABEL = { free: 'Bepul', basic: 'Oddiy', epic: 'Noyob (Epic)' }
// Qaysi ko'rinish ochiq: admin — hammasi; epic xaridi — oddiy ham, noyob ham; oddiy xarid — faqat oddiylar
export function avatarUnlocked(u, look) {
  const a = typeof look === 'string' ? AVATARS.find((x) => x.id === look) : look
  if (!a) return false
  if (a.tier === 'free' || u?.role === 'admin') return true
  if (a.tier === 'basic') return u?.frame === 'basic' || u?.frame === 'epic'
  return u?.frame === 'epic'
}
// Ko'rsatiladigan avatar: tanlangani ochiq bo'lsa — o'sha, aks holda ('default' — hali tanlanmagan) ramkaga mos birinchi ko'rinish
export function avatarOf(u) {
  const a = AVATARS.find((x) => x.id === u?.avatar)
  if (a && (u?.role === undefined || avatarUnlocked(u, a))) return a
  if (u?.frame === 'epic') return AVATARS.find((x) => x.tier === 'epic')
  if (u?.frame === 'basic') return AVATARS.find((x) => x.tier === 'basic')
  return AVATARS[0]
}

// ── Sana (Toshkent vaqti) ──
export function dayOf(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tashkent', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date)
}
export function dayDiff(a, b) { return Math.round((Date.parse(a + 'T00:00:00Z') - Date.parse(b + 'T00:00:00Z')) / 86400000) }
export function addDays(d, n) { const t = new Date(Date.parse(d + 'T00:00:00Z') + n * 86400000); return t.toISOString().slice(0, 10) }
export function weekStart(d) { const dow = new Date(d + 'T00:00:00Z').getUTCDay() || 7; return addDays(d, 1 - dow) }

// ── Daraja: XP_jami(L) = 100·L^1.5 ──
export const xpForLevel = (L) => Math.round(100 * Math.pow(L, 1.5))
export function levelForXp(xp) {
  let L = Math.max(0, Math.floor(Math.pow(Math.max(xp, 0) / 100, 2 / 3)))
  while (xpForLevel(L + 1) <= xp) L++
  while (L > 0 && xpForLevel(L) > xp) L--
  return L
}
export function levelProgress(xp) {
  const L = levelForXp(xp), a = xpForLevel(L), b = xpForLevel(L + 1)
  return { level: L, into: xp - a, need: b - a, pct: Math.min(100, Math.round(((xp - a) / (b - a)) * 100)) }
}

export const bandOf = (grade) => (grade <= 4 ? 'kids' : grade <= 7 ? 'middle' : 'exam')
// Liga guruhi: ustoz va adminlar o'z ligasida (o'quvchilarning o'tish o'rinlarini egallamaydi),
// umumiy reytingda esa hamma birga turadi
// Ustoz/admin o'zi o'qiganda: sinfi yo'q — imtihon darajasidagi (9-sinf) darslar ochiladi
export const learnGrade = (u) => (u?.grade ? u.grade : isStaff(u?.role) ? 9 : u?.grade)
export const bandFor = (u) => (isStaff(u?.role) ? 'staff' : bandOf(u?.grade || 6))
export const BAND_LABEL = { kids: '1–4-sinf', middle: '5–7-sinf', exam: '8–11-sinf', staff: 'Ustozlar va adminlar' }

// Umumiy reyting: o'quvchi, ustoz va admin bitta ro'yxatda. Teng XP — teng o'rin (1, 1, 3 ...).
// scope: 'all' | 'student' | 'staff'. Ro'yxat limit bilan kesiladi, lekin o'zim doim ko'rinaman.
export function rankBoard(users, { scope = 'all', limit = 50, me = null } = {}) {
  const inScope = (r) => EARNS_XP(r.role) && (scope === 'all' || (scope === 'student' ? r.role === 'student' : isStaff(r.role)))
  const rows = users.filter(inScope).sort((a, b) => (b.xp || 0) - (a.xp || 0) || String(a.name).localeCompare(String(b.name)))
  let rank = 0
  const ranked = rows.map((r, i) => { if (i === 0 || (r.xp || 0) !== (rows[i - 1].xp || 0)) rank = i + 1; return { ...r, xp: r.xp || 0, rank, me: r.id === me } })
  return ranked.filter((r, i) => i < limit || r.me)
}

export function questTargets(band) {
  if (band === 'staff') return [{ key: 'lesson', n: 1, t: '1 ta dars yoki IELTS/CEFR darsi' }, { key: 'teach', n: 1, t: 'Sinfga 1 ta uy vazifasi bering' }]
  if (band === 'kids') return [{ key: 'lesson', n: 2, t: '2 ta mini-dars' }, { key: 'vocab', n: 1, t: 'So‘z o‘yini' }]
  if (band === 'exam') return [{ key: 'lesson', n: 1, t: '1 ta mikro-dars' }, { key: 'vocab', n: 1, t: '10 ta so‘z' }, { key: 'ai', n: 1, t: '1 ta AI tekshiruv' }]
  return [{ key: 'vocab', n: 1, t: '10 ta so‘z yodla' }, { key: 'lesson', n: 1, t: '1 ta dars' }, { key: 'duel', n: 1, t: '1 ta duel o‘yna' }]
}
export function questProgress(daily, band) {
  const counts = (daily && daily.counts) || {}
  const list = questTargets(band).map((q) => ({ ...q, have: Math.min(counts[q.key] || 0, q.n), done: (counts[q.key] || 0) >= q.n }))
  return { list, allDone: list.every((q) => q.done), claimed: !!(daily && daily.questsClaimed) }
}

export function newDaily(day) { return { day, xp: 0, coins: 0, counts: {}, refRuns: {}, questsClaimed: false } }

// ── Streak: o'tkazib yuborilgan kunlar Freeze bilan yopiladi, aks holda uziladi ──
export function syncStreak(p, today) {
  const q = { ...p }
  if (!q.streakLastDay || !q.streakCount) return q
  const missed = dayDiff(today, q.streakLastDay) - 1
  if (missed <= 0) return q
  if (missed <= q.streakFreezes) { q.streakFreezes -= missed; q.streakLastDay = addDays(today, -1) }
  else { q.streakLost = q.streakCount; q.streakCount = 0; q.streakBrokenOn = today; q.streakFreezes = 0 }
  return q
}

// ── Asosiy formula: XP = round(XP_asosiy × K_aniqlik × K_streak × K_takror) ──
export function award(profile, dailyIn, { activity, accuracy = 1, ref, topic }, now = new Date()) {
  const rule = ACTIVITIES[activity]
  if (!rule) throw new Error('Noma’lum faoliyat: ' + activity)
  const today = dayOf(now)
  let p = syncStreak(profile, today)
  const d = dailyIn && dailyIn.day === today ? { ...dailyIn, counts: { ...dailyIn.counts }, refRuns: { ...dailyIn.refRuns } } : newDaily(today)

  const count = d.counts[rule.limitKey] || 0
  if (count >= rule.limit) return { profile: p, daily: d, result: { ok: false, reason: 'Bugungi limit tugadi', xp: 0, coins: 0 } }

  const kAcc = accuracy >= 1 ? 1.2 : Math.max(accuracy, 0)
  const kStreak = 1 + Math.min(p.streakCount, 10) * 0.05
  const runKey = ref || activity
  const runs = (d.refRuns[runKey] || 0) + 1
  const kRep = runs === 1 ? 1 : runs === 2 ? 0.5 : 0.1

  let xp = Math.round(rule.xp * kAcc * kStreak * kRep)
  const boosted = p.xp2Until && Date.parse(p.xp2Until) > now.getTime()
  if (boosted) xp *= 2
  let coins = Math.min(Math.round(rule.coins * kRep), Math.max(DAILY_COIN_CAP - d.coins, 0))
  let bonus = 0
  const messages = []

  let streakUp = false
  if (d.xp < STREAK_MIN_XP && d.xp + xp >= STREAK_MIN_XP && p.streakLastDay !== today) {
    streakUp = true
    p.streakCount = p.streakLastDay === addDays(today, -1) ? p.streakCount + 1 : 1
    p.streakLastDay = today
    if (p.streakCount === 7) { bonus += 30; messages.push('7 kunlik zanjir: +30 tanga') }
    if (p.streakCount === 30) { bonus += 150; p.badges = [...(p.badges || []), 'streak30']; messages.push('30 kunlik zanjir: +150 tanga va nishon') }
    if (p.streakCount === 100) { bonus += 500; p.badges = [...(p.badges || []), 'streak100']; messages.push('100 kunlik zanjir: +500 tanga') }
  }

  d.xp += xp; d.coins += coins
  d.counts[rule.limitKey] = count + 1
  d.refRuns[runKey] = runs

  const band = bandFor(p)
  let questsDone = false
  if (!d.questsClaimed && questProgress(d, band).allDone) {
    questsDone = true; d.questsClaimed = true
    xp += QUEST_BONUS.xp; d.xp += QUEST_BONUS.xp; bonus += QUEST_BONUS.coins
    messages.push('Kunlik kvestlar bajarildi: +40 XP, +20 tanga')
  }

  const oldLevel = levelForXp(p.xp)
  const newLevel = levelForXp(p.xp + xp)
  if (newLevel > oldLevel) { bonus += 10 * newLevel; messages.push(`Yangi daraja: ${newLevel} (+${10 * newLevel} tanga)`) }

  p.xp += xp; p.coins += coins + bonus; p.level = newLevel
  const wk = weekStart(today)
  p.weekXp = p.weekKey === wk ? (p.weekXp || 0) + xp : xp
  p.weekKey = wk

  return {
    profile: p, daily: d,
    result: { ok: true, xp, coins: coins + bonus, level: newLevel, levelUp: newLevel > oldLevel, streak: p.streakCount, streakUp, questsDone, boosted, messages, factors: { accuracy: kAcc, streak: kStreak, repeat: kRep }, activity, topic, accuracy, ref },
  }
}

// ── Do'kon ──
export function buy(profile, purchases, itemId, now = new Date()) {
  const it = SHOP.find((s) => s.id === itemId)
  if (!it) return { error: 'Mahsulot topilmadi' }
  if (profile.coins < it.price) return { error: 'Tanga yetarli emas' }
  const mine = purchases.filter((x) => x.itemId === itemId && x.status !== 'rejected')
  const today = dayOf(now)
  if (it.rule === 'freeze' && profile.streakFreezes >= MAX_FREEZES) return { error: 'Maksimal 2 ta Freeze saqlash mumkin' }
  if (it.rule === 'daily1' && mine.some((x) => dayOf(new Date(x.at)) === today)) return { error: 'Kuniga 1 marta' }
  if (it.rule === 'once' && mine.length) return { error: 'Allaqachon sotib olingan' }
  if (it.rule === 'monthly1' && mine.some((x) => dayOf(new Date(x.at)).slice(0, 7) === today.slice(0, 7))) return { error: 'Oyiga 1 marta' }
  if (it.rule === 'quarter1') {
    const q = (d) => d.slice(0, 4) + '-' + Math.floor((+d.slice(5, 7) - 1) / 3)
    if (mine.some((x) => q(dayOf(new Date(x.at))) === q(today))) return { error: 'Chorakda 1 marta' }
  }
  const p = { ...profile, coins: profile.coins - it.price }
  if (it.rule === 'freeze') p.streakFreezes += 1
  if (it.id === 'xp2') p.xp2Until = new Date(now.getTime() + 15 * 60000).toISOString()
  if (it.id === 'avatar' && p.frame !== 'epic') p.frame = 'basic' // epic bor bo'lsa pasaytirmaymiz
  if (it.id === 'epic') p.frame = 'epic'
  return { profile: p, purchase: { id: crypto.randomUUID(), userId: profile.id, itemId, price: it.price, status: it.approval ? 'pending' : 'done', at: now.toISOString() } }
}

export function repairStreak(profile, now = new Date()) {
  const today = dayOf(now)
  if (!profile.streakBrokenOn || dayDiff(today, profile.streakBrokenOn) > 1) return { error: 'Tiklash muddati o‘tgan (24 soat)' }
  if (profile.streakRepairMonth === today.slice(0, 7)) return { error: 'Oyiga 1 marta' }
  if (profile.coins < 100) return { error: 'Tanga yetarli emas' }
  return { profile: { ...profile, coins: profile.coins - 100, streakCount: profile.streakLost, streakLastDay: addDays(today, -1), streakBrokenOn: null, streakRepairMonth: today.slice(0, 7) } }
}

// ── Liga zonalari ──
export function zoneOf(tier, rank) {
  const t = TIERS[tier - 1]
  if (tier < 5 && rank <= t.promote) return 'up'
  if (tier > 1 && rank >= t.demoteFrom) return 'down'
  return 'stay'
}
export function settleWeek(profile, rank) {
  const t = TIERS[profile.leagueTier - 1]
  const p = { ...profile }
  if (rank <= 3) p.coins += t.rewards[rank - 1]
  const z = zoneOf(p.leagueTier, rank)
  if (z === 'up') p.leagueTier += 1
  if (z === 'down') p.leagueTier -= 1
  return { profile: p, zone: z, reward: rank <= 3 ? t.rewards[rank - 1] : 0 }
}

// ── Smart Review (Leitner: 1, 1, 2, 4, 7, 15 kun) ──
const GAPS = [1, 1, 2, 4, 7, 15]
export function srsNext(card, correct, today) {
  const box = correct ? Math.min((card?.box || 0) + 1, 5) : 0
  return { box, due: addDays(today, GAPS[box]), wrong: (card?.wrong || 0) + (correct ? 0 : 1) }
}

// ── Ball prognozi: oxirgi natijalardan og'irlikli o'rtacha (yangisi muhimroq) ──
export function predictScore(results, exam = 'ielts') {
  if (!results.length) return null
  const sorted = [...results].sort((a, b) => Date.parse(a.at) - Date.parse(b.at)).slice(-5)
  let w = 0, s = 0
  sorted.forEach((r, i) => { const k = i + 1; w += k; s += k * r.overall })
  const v = s / w
  return exam === 'ielts' ? Math.round(v * 2) / 2 : Math.round(v)
}
export const CEFR = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']

// Jonli duel natijalar jadvali: ko'p to'g'ri javob, teng bo'lsa — tezroq tugatgan
export function duelRanking(peers, scores) {
  const ids = new Set([...peers.map((p) => p.id), ...Object.keys(scores)])
  return [...ids].map((id) => {
    const p = peers.find((x) => x.id === id) || scores[id] || {}
    const s = scores[id] || {}
    return { id, name: p.name || s.name || '—', role: p.role || s.role || 'student', score: s.score || 0, answered: s.answered || 0, ms: s.ms ?? Infinity }
  }).sort((a, b) => b.score - a.score || a.ms - b.ms)
}
