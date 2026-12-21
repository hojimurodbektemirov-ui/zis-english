import { useMemo, useState } from 'react'
import * as P from '../lib/progress.js'
import * as E from '../lib/engine.js'
import { Icon, Bar, speak } from './ui.jsx'
import { STOPS } from '../data/trip.js'

// Sayohat pasporti: faol kunlar to'plami. Zanjir uzilsa ham muhrlar yo'qolmaydi.
export function PassportCard({ data, user }) {
  const days = useMemo(() => (data ? P.tripDays(user.id, data.logs, user.streakCount) : 0), [data, user])
  const [sel, setSel] = useState(null)
  if (!data) return <section className="card p-6"><div className="h-40 rounded-2xl bg-paper skeleton" /></section>
  const got = STOPS.filter(([d]) => days >= d).length
  const next = STOPS[got], prev = got ? STOPS[got - 1][0] : 0
  const at = sel ?? Math.max(0, got - 1)
  const [, icon, city, country, en, uz] = STOPS[at]
  return (
    <section className="card p-6 flex flex-col gap-5" aria-labelledby="pass-h">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h2 id="pass-h" className="text-xl font-bold">Sayohat pasporti</h2><p className="text-muted text-sm max-w-lg">Kuniga 20 XP yig‘sangiz, sayohat bir kun oldinga siljiydi. Zanjir uzilsa ham muhrlar qoladi.</p></div>
        <p className="font-semibold"><span className="font-display text-3xl font-bold">{got}</span> <span className="text-muted">/ {STOPS.length} shahar</span></p>
      </div>
      {next
        ? <div className="flex flex-col gap-2"><Bar pct={((days - prev) / (next[0] - prev)) * 100} color="#C2410C" h={8} /><p className="text-sm">Keyingi shahar: <b>{next[2]}</b>, yana {next[0] - days} faol kun</p></div>
        : <p className="chip bg-green-100 text-green-800 self-start">Sayohat yakunlandi: Toshkentdan Samarqandgacha!</p>}
      <ol className="stamps">
        {STOPS.map(([d, ic, c], i) => (
          <li key={c}>
            <button disabled={i >= got} aria-pressed={i < got && at === i} onClick={() => setSel(i)} className={`stamp s${i % 4} ${i < got ? 'got' : ''}`}>
              {i < got && <span className="text-2xl leading-none" aria-hidden="true">{ic}</span>}<span className="stamp-c">{c}</span><span className="text-[11px]">{d}-kun</span>
            </button>
          </li>
        ))}
      </ol>
      {got > 0 && (
        <div className="rounded-2xl bg-paper p-4 flex items-start gap-3" aria-live="polite">
          <button onClick={() => speak(en)} className="w-11 h-11 shrink-0 rounded-full grid place-items-center bg-orange-100 text-flame" aria-label="Faktni tinglash"><Icon name="speaker" /></button>
          <div><p className="text-sm text-muted">{icon} {city}, {country}</p><p className="font-semibold text-[17px]" lang="en">{en}</p><p className="text-muted">{uz}</p></div>
        </div>
      )}
    </section>
  )
}

// Yil yakuni: faqat dekabr va yanvarda ko'rinadi
const MON = ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyun', 'Iyul', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek']
const num = (n) => n.toLocaleString('ru-RU')
export function YearCard({ data }) {
  const year = P.reviewYear(E.dayOf())
  const r = useMemo(() => (data && year ? P.yearReview(data.logs, year) : null), [data, year])
  if (!r?.xp) return null
  const max = Math.max(...r.months)
  return (
    <section className="rounded-[28px] p-6 sm:p-8 bg-[#1E1B4B] text-white grid gap-8 lg:grid-cols-2 items-end" aria-labelledby="year-h">
      <div className="flex flex-col gap-5">
        <div><h2 id="year-h" className="text-2xl sm:text-3xl font-bold">{year}-yildagi natijangiz</h2><p className="text-white/75 mt-1">Eng faol oy: {MON[r.bestMonth]} ({num(max)} XP)</p></div>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
          {[['Yig‘ilgan XP', num(r.xp)], ['Faol kunlar', r.activeDays], ['Tugatilgan darslar', r.lessons], ['Bir kunlik rekord', num(r.bestDay) + ' XP']].map(([l, v]) => <div key={l} className="flex flex-col-reverse"><dt className="text-white/75 text-sm">{l}</dt><dd className="font-display text-3xl font-bold">{v}</dd></div>)}
        </dl>
      </div>
      <ol className="flex items-end gap-1.5 h-[180px]" aria-label="Oylar bo‘yicha XP">
        {r.months.map((v, i) => (
          <li key={i} title={`${MON[i]}: ${v} XP`} className="flex-1 h-full flex flex-col justify-end items-center gap-1.5 min-w-0">
            <span className="sr-only">{MON[i]}: {v} XP</span>
            <span aria-hidden="true" className="w-full flex-1 min-h-0 flex items-end"><span className="w-full rounded-t-[4px]" style={{ height: `max(2px, ${(v / max) * 100}%)`, background: i === r.bestMonth ? '#D4FF3A' : '#8B87E8' }} /></span>
            <span aria-hidden="true" className="text-[10px] sm:text-[11px] text-white/75">{MON[i]}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}
