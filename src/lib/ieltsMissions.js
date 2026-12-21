// IELTS Missiyalari: 4 haftalik yo'l. Ko'pchilik missiya natijalardan (exam_results) avtomatik bajariladi,
// qolganlari (darslar, lug'at) o'quvchi o'zi belgilaydi — brauzerda saqlanadi.
// check: { section, minPct?, minBand?, cue?, task?, mock?, count? } yoki manual: true
export const MISSION_WEEKS = [
  { n: 1, title: 'Tanishuv', goal: 'Imtihon formati va boshlang‘ich darajangizni bilib oling' },
  { n: 2, title: 'Asos', goal: 'Reading va Listening strategiyalari, birinchi Cue Card' },
  { n: 3, title: 'Mahsuldor ko‘nikmalar', goal: 'Writing Task 1–2 va Speaking — AI tahlili bilan' },
  { n: 4, title: 'Imtihon rejimi', goal: 'To‘liq mock testlar va maqsad bandga yaqinlashish' },
]

export const MISSIONS = [
  { id: 'w1-format', week: 1, title: 'IELTS formatini o‘rganing', desc: '“Umumiy” bo‘limida 4 ko‘nikma qanday tuzilganini o‘qing.', tab: 'overview', manual: true },
  { id: 'w1-calc', week: 1, title: 'Maqsad bandni belgilang', desc: 'Kalkulyatorda maqsad bandingizni tanlang va kerakli to‘g‘ri javoblar sonini ko‘ring.', tab: 'calc', manual: true },
  { id: 'w1-lesson', week: 1, title: 'Birinchi 3 ta darsni tugating', desc: '“Darslar” bo‘limidagi IELTS kursidan boshlang.', tab: 'course', manual: true },
  { id: 'w1-reading', week: 1, title: 'Reading: birinchi urinish', desc: 'Reading passage testini topshiring.', tab: 'reading', check: { section: 'reading' } },
  { id: 'w1-listening', week: 1, title: 'Listening: birinchi urinish', desc: 'Listening Section 1 testini topshiring.', tab: 'listening', check: { section: 'listening' } },

  { id: 'w2-words', week: 2, title: 'Listening Words: 30 ta so‘z', desc: 'Listening lug‘atidan 30 ta so‘zni o‘rganing.', tab: 'listening', manual: true },
  { id: 'w2-reading60', week: 2, title: 'Reading: 60% dan yuqori', desc: 'Reading testida kamida 60% to‘g‘ri javob.', tab: 'reading', check: { section: 'reading', minPct: 0.6 } },
  { id: 'w2-listening60', week: 2, title: 'Listening: 60% dan yuqori', desc: 'Listening testida kamida 60% to‘g‘ri javob.', tab: 'listening', check: { section: 'listening', minPct: 0.6 } },
  { id: 'w2-cue1', week: 2, title: 'Birinchi Cue Card', desc: 'Speaking Part 2: 1 daqiqa tayyorlanib, 2 daqiqa gapiring va tahlilni oling.', tab: 'speaking', check: { section: 'speaking', cue: true } },
  { id: 'w2-part1', week: 2, title: 'Part 1 savollariga javob', desc: 'Part 1 dagi 9 ta savolga ovoz chiqarib 2–3 gapdan javob bering.', tab: 'speaking', manual: true },

  { id: 'w3-t1', week: 3, title: 'Writing Task 1', desc: 'Grafikni tasvirlang (150+ so‘z) va bahoni oling.', tab: 'writing', check: { section: 'writing', task: 'Task 1' } },
  { id: 'w3-t2', week: 3, title: 'Writing Task 2', desc: 'Insho yozing (250+ so‘z) va xatolar ro‘yxatini oling.', tab: 'writing', check: { section: 'writing', task: 'Task 2' } },
  { id: 'w3-t2-6', week: 3, title: 'Writing: Band 6+', desc: 'Writing’da kamida 6.0 taxminiy band oling.', tab: 'writing', check: { section: 'writing', minBand: 6 } },
  { id: 'w3-cue3', week: 3, title: '3 ta turli Cue Card', desc: 'Uch xil mavzuda gapiring — har safar tavsiyalarni qo‘llang.', tab: 'speaking', check: { section: 'speaking', cue: true, count: 3, distinct: true } },
  { id: 'w3-cue6', week: 3, title: 'Speaking: Band 6+', desc: 'Cue Card’da kamida 6.0 taxminiy band oling.', tab: 'speaking', check: { section: 'speaking', cue: true, minBand: 6 } },

  { id: 'w4-mockR', week: 4, title: 'Mock Reading (40 savol)', desc: '“To‘liq test” bo‘limida Reading mock’ni topshiring.', tab: 'mock', check: { section: 'reading', mock: true } },
  { id: 'w4-mockL', week: 4, title: 'Mock Listening (40 savol)', desc: '“To‘liq test” bo‘limida Listening mock’ni topshiring.', tab: 'mock', check: { section: 'listening', mock: true } },
  { id: 'w4-mock65', week: 4, title: 'Mock: Band 6.5+', desc: 'Mock Reading yoki Listening’da 6.5 va undan yuqori.', tab: 'mock', check: { mock: true, minBand: 6.5 } },
  { id: 'w4-cue7', week: 4, title: 'Speaking: Band 7', desc: 'Cue Card’da 7.0 taxminiy bandga chiqing.', tab: 'speaking', check: { section: 'speaking', cue: true, minBand: 7 } },
  { id: 'w4-all', week: 4, title: 'To‘rt ko‘nikma — bir haftada', desc: 'Oxirgi 7 kun ichida Reading, Listening, Writing va Speaking natijasi bo‘lsin.', tab: 'overview', check: { allSkills: 7 } },
]

const pct = (r) => (r.score != null && r.maxScore ? r.score / r.maxScore : null)
const isMock = (r) => /^Mock /.test(r.label || '')
const isCue = (r) => r.details?.mode === 'cue'

function matches(r, c) {
  if (c.section && r.section !== c.section) return false
  if (c.cue && !isCue(r)) return false
  if (c.mock && !isMock(r)) return false
  if (c.task && r.details?.task !== c.task) return false
  if (c.minPct != null && !(pct(r) >= c.minPct)) return false
  if (c.minBand != null && !(r.band >= c.minBand)) return false
  return true
}

// rows — exam_results (IELTS), manual — { [missionId]: true }, now — sana (test uchun)
export function missionStatus(rows = [], manual = {}, now = Date.now()) {
  const done = {}
  for (const m of MISSIONS) {
    if (m.manual) { done[m.id] = !!manual[m.id]; continue }
    const c = m.check
    if (c.allSkills) {
      const since = now - c.allSkills * 86400000
      const recent = rows.filter((r) => new Date(r.at).getTime() >= since)
      done[m.id] = ['reading', 'listening', 'writing', 'speaking'].every((s) => recent.some((r) => r.section === s))
      continue
    }
    const hit = rows.filter((r) => matches(r, c))
    const n = c.distinct ? new Set(hit.map((r) => r.details?.card || r.label)).size : hit.length
    done[m.id] = n >= (c.count || 1)
  }
  const total = MISSIONS.length
  const count = Object.values(done).filter(Boolean).length
  // Hafta ochilishi: oldingi haftaning kamida 3 ta missiyasi bajarilgan bo'lsa (1-hafta doim ochiq)
  const weekDone = (w) => MISSIONS.filter((m) => m.week === w && done[m.id]).length
  const unlocked = []
  for (const w of MISSION_WEEKS) unlocked.push(w.n === 1 || (unlocked[w.n - 2] && weekDone(w.n - 1) >= 3))
  const next = MISSIONS.find((m) => !done[m.id] && unlocked[m.week - 1]) || null
  return { done, count, total, unlocked, next, weekDone }
}
