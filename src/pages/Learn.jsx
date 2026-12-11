import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../App.jsx'
import { api } from '../lib/api.js'
import * as E from '../lib/engine.js'
import { middleUnits, examTopics, KID_STEPS } from '../lib/quiz.js'
import { PRIMARY } from '../data/primary/index.js'
import { BOOKS } from '../data/content.js'
import { Icon, Bar } from '../components/ui.jsx'

export default function Learn() {
  const { user } = useApp()
  // Ustoz/admin: 1–11-sinflarning barcha darslari ochiq (sinf tanlanadi, tanlov eslab qolinadi)
  const staff = E.isStaff(user.role)
  const [sg, setSg] = useState(() => (staff ? +localStorage.getItem('zis-staff-grade') || 9 : null))
  const pickSg = (g) => { setSg(g); try { localStorage.setItem('zis-staff-grade', String(g)) } catch (e) {} }
  const myGrade = staff ? sg : E.learnGrade(user)
  const band = E.bandOf(myGrade)
  const [grade, setGrade] = useState(BOOKS[myGrade] ? myGrade : 7)
  useEffect(() => { if (staff && BOOKS[sg]) setGrade(sg) }, [sg]) // eslint-disable-line
  // Ustoz uchun darslar ochiq yo'l orqali ochiladi: sinf darsning o'zidan olinadi
  const base = staff ? `/class/${myGrade}` : '/app'
  const [done, setDone] = useState({})
  useEffect(() => {
    // Tugatilgan darslar: faoliyat tarixidagi ref lar (demo: logs; supabase: daily ref_runs bilan cheklangan)
    api.daily().then((d) => setDone(d.refRuns || {}))
  }, [])

  const picker = staff && (
    <div className="card p-4 flex flex-col gap-2">
      <p className="font-semibold">Ustoz/admin: barcha sinflar darslari ochiq — sinfni tanlang</p>
      <div role="tablist" aria-label="Sinf tanlash" className="flex gap-1 flex-wrap">
        {Array.from({ length: 11 }, (_, i) => i + 1).map((g) => <button key={g} role="tab" aria-selected={g === sg} onClick={() => pickSg(g)} className={`h-10 min-w-[52px] px-3 rounded-xl font-semibold ${g === sg ? 'bg-ink text-white' : 'bg-paper text-muted hover:text-ink'}`}>{g}</button>)}
      </div>
    </div>
  )
  if (band === 'kids') return <div className="flex flex-col gap-6">{picker}<KidsPath done={done} grade={staff ? sg : user.grade} base={base} /></div>

  return (
    <div className="flex flex-col gap-6">
      {picker}
      <div className="flex flex-wrap justify-between items-end gap-4">
        <div><p className="eyebrow">{band === 'exam' ? 'Grammatika va lug‘at' : `${BOOKS[grade].book} · O‘zbekiston nashri`}</p><h1 className="text-4xl font-bold">Mikro-darslar</h1></div>
        {band === 'middle' && !staff && (
          <div role="tablist" aria-label="Sinf" className="flex gap-1 p-1 bg-white border border-line rounded-2xl">
            {[5, 6, 7].map((g) => <button key={g} role="tab" aria-selected={g === grade} onClick={() => setGrade(g)} className={`h-10 px-4 rounded-xl font-semibold ${g === grade ? 'bg-ink text-white' : 'text-muted'}`}>{g}-sinf</button>)}
          </div>
        )}
      </div>
      {band === 'exam' && (
        <>
          <h2 className="text-2xl font-bold">Grammatika (imtihon darajasi)</h2>
          <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr))]">
            {examTopics().map((t) => (
              <Link key={t.id} to={`${base}/lesson/grammar/${t.id}`} className="card p-5 hover:border-ink flex flex-col gap-2 min-h-[140px]">
                <span className="text-[13px] font-bold text-muted">{t.count} savol · ~5 daqiqa</span>
                <span className="font-display text-xl font-bold">{t.title}</span>
                <span className="mt-auto text-indigo font-semibold text-sm flex items-center gap-1">Boshlash <Icon name="arrow" size={16} /></span>
              </Link>
            ))}
          </div>
          <h2 className="text-2xl font-bold mt-2">Lug‘at ({BOOKS[grade].book} mavzulari)</h2>
        </>
      )}
      <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr))]">
        {middleUnits(grade).map((u) => {
          const runs = done['unit-' + u.id] || 0
          return (
            <Link key={u.id} to={`${base}/lesson/unit/${u.id}`} className="card p-5 hover:border-ink flex flex-col gap-2 min-h-[170px] group">
              <div className="flex justify-between text-[13px] font-bold text-muted"><span>UNIT {u.n}</span><span>{u.words.length} so‘z</span></div>
              <span className="font-display text-xl font-bold leading-tight">{u.title}</span>
              <span className="text-sm text-muted">Grammatika: {u.topic}</span>
              <div className="mt-auto flex items-center gap-2"><div className="flex-1"><Bar pct={runs ? 100 : 0} color="#15803D" h={6} /></div>{runs > 0 && <span className="text-[13px] text-green-700 font-semibold">bugun ✓</span>}</div>
            </Link>
          )
        })}
      </div>
      <p className="text-[13px] text-muted">Bir darsni bir kunda qayta ishlash: 2-marta ×0.5, 3-martadan ×0.1 XP (anti-farming).</p>
    </div>
  )
}

function KidsPath({ done, grade, base = '/app' }) {
  const G = PRIMARY[grade] || PRIMARY[1]
  const units = G.units
  const steps = (u) => (u.review ? [['krev', 'Takror testi', '⭐']] : KID_STEPS)
  const total = units.reduce((n, u) => n + steps(u).length, 0)
  const doneN = units.reduce((n, u) => n + steps(u).filter(([k]) => done[`${k}-${u.id}`]).length, 0)
  const offs = [0, 40, 60, 25, -20, -50, -25]
  return (
    <div className="flex flex-col gap-6">
      <div className="bg-grass text-white rounded-3xl px-6 py-5 shadow-[0_5px_0_#0F5535] flex justify-between items-center flex-wrap gap-3">
        <div><p className="text-sm font-bold uppercase tracking-wide text-green-100">{grade}-sinf · {G.level}</p><h1 className="font-kid text-3xl font-bold">My English path</h1></div>
        <span className="font-kid font-semibold text-lg">{doneN} / {total} bugun</span>
      </div>
      <ol className="flex flex-col items-center gap-8 py-4 overflow-x-hidden">
        {units.map((u, i) => (
          <li key={u.id} className="flex flex-col items-center gap-3" style={{ transform: `translateX(${offs[i % offs.length]}px)` }}>
            <span className="font-kid font-bold text-lg flex items-center gap-2"><span className="text-2xl">{u.emoji}</span>{u.review ? u.title : `${u.n ? `Unit ${u.n}` : 'Welcome'} · ${u.title}`}</span>
            <div className="flex gap-3">
              {steps(u).map(([kind, label, ic]) => {
                const ok = !!done[`${kind}-${u.id}`]
                return (
                  <Link key={kind} to={`${base}/lesson/${kind}/${u.id}`} title={label} aria-label={`${u.title}: ${label}${ok ? ' (bajarildi)' : ''}`} className="w-[70px] h-[66px] rounded-full grid place-items-center text-2xl transition hover:scale-105" style={{ background: ok ? '#FFC93C' : u.color, boxShadow: `0 6px 0 ${ok ? '#E0A800' : 'rgba(0,0,0,.25)'}` }}>
                    {ok ? '⭐' : ic}
                  </Link>
                )
              })}
              {!u.review && <Link to={`${base}/games/${u.id}`} title="O‘yinlar" aria-label={`${u.title}: o‘yinlar`} className="w-[70px] h-[66px] rounded-full grid place-items-center text-2xl transition hover:scale-105" style={{ background: '#FFC93C', boxShadow: '0 6px 0 #E0A800' }}>🎮</Link>}
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
