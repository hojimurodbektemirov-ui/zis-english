// Xato javob tushuntirishi: nima adashtirdi, matndagi dalil, keyingi safar nima qilish kerak.
// Qoidalar savol turi va o'quvchi javobiga qarab — har savolga alohida yozish shart emas.
import { QTYPES, typeOf } from './questionTypes.js'

const norm = (s) => String(s ?? '').trim().toLowerCase().replace(/[.’'"]/g, '').replace(/\s+/g, ' ')

export function distance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return d[a.length][b.length]
}

// [to'g'ri javob, o'quvchi javobi] → nima adashtirdi
const TRAPS = {
  'FALSE|NOT GIVEN': 'Matn bu haqda gapiradi, faqat teskarisini aytadi. Mavzu matnda bor bo‘lsa, NOT GIVEN emas — gapni matn bilan so‘zma-so‘z solishtiring.',
  'NOT GIVEN|FALSE': 'Matn buni rad etmaydi — umuman aytmaydi. Teskarisi aniq yozilmagan bo‘lsa, FALSE emas.',
  'FALSE|TRUE': 'Gap matnga o‘xshaydi, lekin bitta so‘z (son, only, all, never, sabab) ma’noni teskari qiladi.',
  'NOT GIVEN|TRUE': 'Matnda shunga yaqin so‘zlar bor, lekin aynan bu fikr aytilmagan — o‘xshash so‘zlar tuzog‘i.',
  'TRUE|FALSE': 'Matn xuddi shuni boshqa so‘zlar bilan (sinonim) aytadi. So‘z bir xil bo‘lmasa ham ma’no bir xil.',
  'TRUE|NOT GIVEN': 'Ma’lumot matnda bor, faqat boshqa so‘zlar bilan aytilgan — sinonimlarni qidiring.',
  'NO|NOT GIVEN': 'Muallif bu haqda o‘z fikrini aytgan va u gapga zid. Fikr bor bo‘lsa, NOT GIVEN emas.',
  'NOT GIVEN|NO': 'Muallif bu haqda fikr bildirmagan — zid fikr ham yo‘q.',
  'NO|YES': 'Muallif fikri o‘xshash eshitiladi, lekin aslida teskari. Muallifning xulosasiga qarang, boshqalarning fikriga emas.',
  'NOT GIVEN|YES': 'Matnda mavzu bor, lekin muallif aynan shu fikrni aytmagan.',
  'YES|NO': 'Muallif shu fikrda — boshqa so‘zlar bilan aytgan.',
  'YES|NOT GIVEN': 'Muallif fikri matnda bor, sinonimlar bilan yozilgan.',
}

function gapTrap(q, mine) {
  const want = q.accept[0], got = norm(mine)
  if (!got) return 'Javob yozilmagan. Bo‘sh qoldirmang — taxmin ham ball olib kelishi mumkin.'
  if (q.accept.some((a) => got === norm(a) + 's' || got + 's' === norm(a) || got === norm(a) + 'es')) return `Birlik va ko‘plik: kerakli shakl — «${want}». So‘zni matndan aynan ko‘chiring.`
  const close = q.accept.find((a) => distance(norm(a), got) <= (a.length > 6 ? 2 : 1))
  if (close) return `Imlo xatosi: «${mine}» emas, «${close}». Imtihonda noto‘g‘ri yozilgan so‘z ham xato hisoblanadi.`
  if (got.split(' ').length > norm(want).split(' ').length + 1) return 'Ortiqcha so‘z yozdingiz — faqat bo‘sh joyga mos so‘z(lar)ni yozing.'
  return `Bo‘sh joyga boshqa so‘z kerak edi: «${want}». Gapning grammatikasiga qarang — qanday so‘z turi kerak (ot, son, fe’l)?`
}

function trapOf(q, mine) {
  const t = typeOf(q)
  if (t === 'gap') return gapTrap(q, mine)
  if (mine == null || mine === '') return 'Javob tanlanmagan. Bo‘sh qoldirmang — har savolga bitta javob belgilang.'
  if (t === 'heading') return 'Paragrafdagi bitta so‘z sarlavhaga o‘xshagani uchun tanlangan bo‘lishi mumkin. Butun paragrafning asosiy g‘oyasiga qarang.'
  if (t === 'mcq') return `«${q.options[mine]}» matndagi so‘zlarga o‘xshashi mumkin, lekin savolga javob bermaydi. To‘g‘ri variant: «${q.options[q.answer]}».`
  return TRAPS[q.answer + '|' + mine] || `To‘g‘ri javob — ${q.answer}. Gapni matndagi jumla bilan solishtiring.`
}

const STOP = new Set('the a an of to in on at for and or but is are was were be been it its this that with as by from what which who when where why how do does did not no yes true false given paragraph'.split(' '))
const content = (s) => norm(s).replace(/[^a-z0-9 ]/g, ' ').split(' ').filter((w) => w.length > 2 && !STOP.has(w))
const sentencesOf = (lines) => lines.map((x) => (typeof x === 'string' ? x : x[1])).flatMap((t) => String(t).match(/[^.!?]+[.!?]+["”’]?|[^.!?]+$/g) || []).map((s) => s.trim()).filter(Boolean)

// savolga eng mos jumla: bo'sh joyda — javob so'zi bor jumla, qolganlarida — ko'p umumiy so'zli jumla
export function evidenceOf(q, lines) {
  if (!lines || !lines.length || /“|"/.test(q.explain || '')) return null
  const ss = sentencesOf(lines)
  if (q.type === 'gap') {
    const hit = ss.find((s) => q.accept.some((a) => new RegExp(`\\b${String(a).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(s)))
    if (hit) return hit
  }
  const want = new Set(content(q.text + ' ' + (q.type === 'mcq' && !/heading/i.test(q.text) ? q.options[q.answer] : '')))
  let best = null, score = 1
  for (const s of ss) { const n = new Set(content(s).filter((w) => want.has(w))).size; if (n > score) { best = s; score = n } }
  return best
}

export function explainMistake(q, mine, lines) {
  const t = QTYPES.find((x) => x.id === typeOf(q))
  return { trap: trapOf(q, mine), evidence: evidenceOf(q, lines), next: t ? t.tips[0] : null }
}
