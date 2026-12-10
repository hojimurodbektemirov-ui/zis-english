import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api.js'
import * as E from '../lib/engine.js'
import { Icon, Bar } from './ui.jsx'
import { ROAD, currentLevel, nextSteps } from '../lib/roadmap.js'

const PACES = [3, 5, 8, 12]

// O'quvchi yo'l xaritasi: A1 → C2. Hozirgi nuqta, keyingi darajagacha vaqt va shartlar.
export default function Roadmap({ user }) {
  const [data, setData] = useState(null)
  const [pace, setPace] = useState(() => +(localStorage.getItem('zis-pace') || 5))
  useEffect(() => {
    let on = true
    Promise.all([
      api.examResults('cefr').catch(() => []),
      api.reviews().catch(() => ({})),
      api.mocks().catch(() => []),
      api.examResults('ielts').catch(() => []),
    ]).then(([cefr, rev, mocks, ielts]) => {
      if (!on) return
      const placement = cefr.find((r) => r.section === 'placement' && r.level)
      const learned = Object.values(rev).filter((c) => (c.box || 0) >= 3).length
      const bands = [...mocks.filter((m) => m.exam === 'ielts').map((m) => m.overall), ...ielts.filter((r) => r.band != null).map((r) => +r.band)].filter((x) => x != null)
      setData({ placement, learned, bestBand: bands.length ? Math.max(...bands) : null })
    })
    return () => { on = false }
  }, [])
  if (!data) return <section className="card p-6 text-muted">Yo‘l xaritasi yuklanmoqda…</section>

  const { lvl, sure } = currentLevel(data.placement, user.grade)
  const k = E.CEFR.indexOf(lvl)
  const { next, steps } = nextSteps({ cur: lvl, placement: data.placement, learned: data.learned, bestBand: data.bestBand, streak: user.streakCount || 0 })
  const doneSteps = steps.filter((s) => s.ok).length
  const hoursLeft = next ? Math.max(0, next.hours - ROAD[k].hours) : 0
  const weeks = Math.ceil(hoursLeft / pace)
  function changePace(p) { setPace(p); try { localStorage.setItem('zis-pace', p) } catch (e) {} }

  return (
    <section className="card p-6 sm:p-8 flex flex-col gap-6" aria-labelledby="road-h">
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[220px]">
          <p className="eyebrow flex items-center gap-2"><Icon name="map" size={16} />Yo‘l xaritasi · CEFR</p>
          <h2 id="road-h" className="text-2xl sm:text-3xl font-bold">Siz hozir {lvl} — {ROAD[k].name}{sure ? '' : ' (taxminiy)'}</h2>
        </div>
        {!sure && <Link to="/cefr" className="btn-ghost h-11">Darajani aniqlash testi</Link>}
      </div>

      <ol className="grid grid-cols-6 gap-1 sm:gap-2" aria-label="Darajalar">
        {ROAD.map((r, i) => {
          const state = i < k ? 'done' : i === k ? 'here' : i === k + 1 ? 'next' : 'later'
          return (
            <li key={r.lvl} className="flex flex-col items-center gap-2 relative" aria-current={state === 'here' ? 'step' : undefined}>
              {i > 0 && <span className={`absolute top-[22px] right-1/2 w-full h-1 -z-0 ${i <= k ? 'bg-indigo' : 'bg-line'}`} aria-hidden="true" />}
              <span className={`relative z-10 w-11 h-11 rounded-full grid place-items-center font-display font-bold text-sm ${state === 'done' ? 'bg-indigo text-white' : state === 'here' ? 'bg-lime text-ink ring-4 ring-indigo/30 pop' : state === 'next' ? 'bg-white border-2 border-indigo text-indigo' : 'bg-paper border border-line text-muted'}`}>
                {state === 'done' ? <Icon name="check" size={18} /> : r.lvl}
              </span>
              <span className={`text-[11px] sm:text-[13px] text-center leading-tight ${state === 'here' ? 'font-bold' : 'text-muted hidden sm:block'}`}>{state === 'here' ? 'Siz shu yerdasiz' : r.name}</span>
            </li>
          )
        })}
      </ol>

      {next ? (
        <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr))]">
          <div className="rounded-3xl bg-paper p-5 flex flex-col gap-3">
            <p className="font-bold text-lg">{lvl} → {next.lvl}: taxminan {weeks} hafta</p>
            <p className="text-sm text-muted">Qolgan o‘qish vaqti ≈ {hoursLeft} soat. {next.lvl}: {next.can}</p>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold">Haftasiga:</span>
              {PACES.map((p) => <button key={p} onClick={() => changePace(p)} aria-pressed={pace === p} className={`chip h-9 ${pace === p ? 'bg-indigo text-white' : 'bg-white border border-line'}`}>{p} soat</button>)}
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <p className="font-bold">Shartlar · {doneSteps}/{steps.length} bajarildi</p>
            <ul className="flex flex-col gap-2">
              {steps.map((s) => (
                <li key={s.t}>
                  <Link to={s.href} className="flex items-center gap-3 rounded-2xl border border-line p-3 hover:border-ink">
                    <span className={`w-8 h-8 rounded-xl grid place-items-center shrink-0 ${s.ok ? 'bg-green-600 text-white' : 'bg-paper text-muted'}`}><Icon name={s.ok ? 'check' : 'target'} size={16} /></span>
                    <span className="flex-1 min-w-0"><span className="font-semibold block text-[15px]">{s.t}</span>{s.pct != null && !s.ok && <Bar pct={s.pct} h={5} />}</span>
                    <span className="text-sm text-muted shrink-0">{s.have}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : <p className="font-semibold">Eng yuqori daraja — C2. Tabriklaymiz!</p>}
    </section>
  )
}
