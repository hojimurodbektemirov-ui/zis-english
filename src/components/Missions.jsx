import { useEffect, useMemo, useRef, useState } from 'react'
import { useApp } from '../App.jsx'
import { Icon, Bar, speak, shuffle } from './ui.jsx'
import { Confetti } from './Celebrate.jsx'
import { MISSIONS, fixParts, starsFor } from '../data/ieltsMissions.js'
import { tiles, builderCorrect } from '../lib/lessonGames.js'
import { diffWords, readProgress, saveProgress } from '../lib/practice.js'
import { EARNS_XP } from '../lib/engine.js'

// IELTS missiyalari: 4 bosqich × 4 missiya, har biri 7 ta aralash mashq (≈5 daqiqa)
const FLAT = MISSIONS.flatMap((m) => m.list.map((x) => ({ ...x, module: m })))
const pid = (id) => 'mission-' + id
const PASS = 60

function Stars({ n }) {
  return <span role="img" aria-label={`${n} / 3 yulduz`} className="flex gap-0.5">{[0, 1, 2].map((i) => <Icon key={i} name="star" size={15} fill={i < n ? '#F5B301' : 'none'} className={i < n ? 'text-[#F5B301]' : 'text-muted opacity-50'} />)}</span>
}

export default function Missions({ userId }) {
  const { user, award } = useApp()
  const [best, setBest] = useState(() => readProgress(userId))
  const [open, setOpen] = useState(null)
  const pct = (id) => best[pid(id)] ?? -1
  const nextUp = FLAT.find((m) => pct(m.id) < PASS)
  const done = FLAT.filter((m) => pct(m.id) >= PASS).length
  const stars = FLAT.reduce((s, m) => s + starsFor(pct(m.id)), 0)

  function finish(m, score) {
    const passedBefore = pct(m.id) >= PASS
    saveProgress(userId, pid(m.id), score)
    setBest(readProgress(userId))
    // XP faqat missiya birinchi marta o'tilganda
    if (score >= PASS && !passedBefore && EARNS_XP(user.role)) award({ activity: 'lesson', accuracy: score / 100, ref: pid(m.id), topic: 'IELTS ' + m.module.title }).catch(() => {})
  }

  const cur = FLAT.findIndex((m) => m.id === open)
  if (cur >= 0) return <Play key={open} m={FLAT[cur]} next={FLAT[cur + 1]} onFinish={(s) => finish(FLAT[cur], s)} onOpen={setOpen} />

  return (
    <div className="flex flex-col gap-6">
      <div className="card p-6 sm:p-8 flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><h2 className="text-3xl font-bold">IELTS missiyalari</h2><p className="text-muted mt-1 max-w-xl">Har kuni bitta missiya: 7 ta qisqa mashq, taxminan 5 daqiqa. 60% va undan yuqori natija bilan missiya o‘tiladi.</p></div>
          <p className="font-semibold"><span className="font-display text-4xl font-bold">{done}</span> <span className="text-muted">/ {FLAT.length} missiya, {stars} yulduz</span></p>
        </div>
        <Bar pct={(done / FLAT.length) * 100} color="#0F766E" />
        {nextUp
          ? <button className="btn-dark self-start" onClick={() => setOpen(nextUp.id)}><Icon name="arrow" />{done ? 'Davom etish' : 'Boshlash'}: {nextUp.title}</button>
          : <p className="chip bg-green-100 text-green-800 self-start">Barcha missiyalar o‘tildi. Endi 3 yulduzga yetkazing!</p>}
      </div>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {MISSIONS.map((mod) => {
          const passed = mod.list.filter((m) => pct(m.id) >= PASS).length, ok = passed === mod.list.length
          return (
            <section key={mod.id} className="card p-5 flex flex-col gap-4 overflow-hidden" aria-labelledby={'ms-' + mod.id}>
              <div className="flex items-center justify-between gap-2">
                <h3 id={'ms-' + mod.id} className="text-xl font-bold">{mod.title}</h3>
                <span className={`chip ${ok ? 'text-white' : 'bg-paper text-muted'}`} style={ok ? { background: mod.color } : undefined}>{ok ? <><Icon name="check" size={14} />Nishon</> : `${passed}/${mod.list.length}`}</span>
              </div>
              <ol className="ms-path" style={{ '--ms': mod.color }}>
                {mod.list.map((m) => {
                  const p = pct(m.id), isNext = nextUp?.id === m.id
                  return (
                    <li key={m.id}>
                      <button onClick={() => setOpen(m.id)} className={`ms-node ${p >= PASS ? 'is-done' : ''} ${isNext ? 'is-next' : ''}`}>
                        <span className="ms-dot" aria-hidden="true">{m.icon}</span>
                        <span className="font-semibold leading-tight text-center">{m.title}</span>
                        {p >= 0 ? <Stars n={starsFor(p)} /> : <span className="text-[13px] text-muted">{isNext ? 'Keyingi missiya' : '7 ta mashq'}</span>}
                      </button>
                    </li>
                  )
                })}
              </ol>
            </section>
          )
        })}
      </div>
    </div>
  )
}

const TASK = { pick: 'To‘g‘ri javobni tanlang', build: 'So‘zlardan gap tuzing', fix: 'Gapdagi xato so‘zni bosing', hear: 'Tinglang va yozing' }

function Play({ m, next, onFinish, onOpen }) {
  const [k, setK] = useState(0)
  const [res, setRes] = useState(null) // null | true | false
  const [right, setRight] = useState(0)
  const [end, setEnd] = useState(null)
  const go = useRef(null)
  const x = m.items[k], color = m.module.color
  useEffect(() => { window.scrollTo({ top: 0 }) }, [])
  useEffect(() => { if (res !== null) go.current?.focus() }, [res])

  function answer(ok) { setRes(ok); if (ok) setRight((n) => n + 1); if (x.t === 'build') speak(x.s) }
  function step() {
    if (k + 1 < m.items.length) { setK(k + 1); setRes(null); return }
    const score = Math.round((right / m.items.length) * 100)
    setEnd(score); onFinish(score)
  }
  function again() { setK(0); setRes(null); setRight(0); setEnd(null) }

  if (end !== null) return (
    <div className="card p-8 sm:p-10 flex flex-col items-center gap-4 text-center max-w-2xl mx-auto w-full" role="status">
      {end >= PASS && <Confetti burst={end} count={120} />}
      <span className="text-6xl" aria-hidden="true">{m.icon}</span>
      <h2 className="text-3xl font-bold">{end >= PASS ? 'Missiya bajarildi!' : 'Yana bir urinib ko‘ring'}</h2>
      <span className="scale-150 my-1"><Stars n={starsFor(end)} /></span>
      <p className="text-muted">{m.items.length} tadan {right} tasi to‘g‘ri. {end < PASS ? 'O‘tish uchun kamida 5 ta to‘g‘ri javob kerak.' : end < 100 ? 'Hammasi to‘g‘ri bo‘lsa, 3 yulduz olasiz.' : 'Benuqson natija!'}</p>
      <div className="flex flex-wrap justify-center gap-3">
        {end >= PASS && next && <button className="btn-dark" onClick={() => onOpen(next.id)}>Keyingisi: {next.title}<Icon name="arrow" /></button>}
        <button className={end >= PASS ? 'btn-ghost' : 'btn-dark'} onClick={again}><Icon name="refresh" />Qaytadan</button>
        <button className="btn-ghost" onClick={() => onOpen(null)}>Barcha missiyalar</button>
      </div>
    </div>
  )

  const wrong = x.t === 'fix' && fixParts(x.s)
  return (
    <div className="flex flex-col gap-5 max-w-3xl mx-auto w-full">
      <div className="flex items-center gap-4">
        <button className="btn-ghost h-11 w-11 !px-0 justify-center shrink-0" onClick={() => onOpen(null)} aria-label="Missiyadan chiqish"><Icon name="x" /></button>
        <div className="flex-1"><Bar pct={((k + (res !== null ? 1 : 0)) / m.items.length) * 100} color={color} /></div>
        <span className="font-semibold text-muted tabular-nums">{k + 1}/{m.items.length}</span>
      </div>
      <div className="card p-6 sm:p-8 flex flex-col gap-5">
        <p className="text-muted font-semibold">{m.icon} {m.title}</p>
        <h2 className="text-2xl font-bold">{TASK[x.t]}</h2>
        {x.t === 'pick' && <Pick key={k} x={x} res={res} onAnswer={answer} />}
        {x.t === 'build' && <Build key={k} x={x} res={res} onAnswer={answer} color={color} />}
        {x.t === 'fix' && <Fix key={k} x={x} res={res} onAnswer={answer} />}
        {x.t === 'hear' && <Hear key={k} x={x} res={res} onAnswer={answer} color={color} />}
      </div>
      {res !== null && (
        <div role="status" className={`rounded-3xl p-5 flex flex-wrap items-center gap-4 ${res ? 'bg-green-100 text-green-900' : 'bg-red-100 text-red-800'}`}>
          <div className="flex-1 min-w-[220px]">
            <p className="font-bold text-lg">{res ? 'To‘g‘ri!' : 'Noto‘g‘ri'}</p>
            {!res && x.t === 'pick' && <p className="font-semibold">Javob: {x.o[0]}</p>}
            {!res && (x.t === 'build' || x.t === 'hear') && <p className="font-semibold" lang="en">{x.s}</p>}
            {wrong && <p className="font-semibold" lang="en">{wrong.words[wrong.bad].replace(/[.,]$/, '')} → {x.to}</p>}
            <p>{x.e || x.uz}</p>
          </div>
          <button ref={go} className="btn-dark" onClick={step}>{k + 1 < m.items.length ? 'Davom etish' : 'Natija'}<Icon name="arrow" /></button>
        </div>
      )}
    </div>
  )
}

const optCls = (state) => `text-left w-full min-h-[52px] px-4 py-3 rounded-2xl border-2 font-semibold transition ${state === 'ok' ? 'border-green-600 bg-green-50' : state === 'bad' ? 'border-red-400 bg-red-50' : 'border-line bg-white enabled:hover:border-ink'}`

function Pick({ x, res, onAnswer }) {
  const opts = useMemo(() => shuffle(x.o), [x])
  const [sel, setSel] = useState(null)
  return (
    <>
      <p className="text-[18px] leading-relaxed">{x.q}</p>
      <div className="flex flex-col gap-2.5">
        {opts.map((o) => <button key={o} disabled={res !== null} onClick={() => { setSel(o); onAnswer(o === x.o[0]) }} className={optCls(res === null ? '' : o === x.o[0] ? 'ok' : o === sel ? 'bad' : '')}>{o}</button>)}
      </div>
    </>
  )
}

function Build({ x, res, onAnswer, color }) {
  const [pool, setPool] = useState(() => tiles(x.s).map((w, i) => ({ w, i })))
  const [picked, setPicked] = useState([])
  return (
    <>
      <p className="text-[18px] leading-relaxed">{x.uz}</p>
      <div className="min-h-[68px] rounded-2xl border-2 border-dashed border-line p-3 flex flex-wrap gap-2" role="group" aria-label="Siz tuzgan gap" lang="en">
        {picked.map((t) => <button key={t.i} disabled={res !== null} onClick={() => { setPicked(picked.filter((y) => y !== t)); setPool([...pool, t]) }} className="px-3 h-11 rounded-xl bg-paper border border-line font-semibold">{t.w}</button>)}
      </div>
      <div className="flex flex-wrap gap-2" lang="en">
        {pool.map((t) => <button key={t.i} onClick={() => { setPool(pool.filter((y) => y !== t)); setPicked([...picked, t]) }} className="px-3 h-11 rounded-xl font-semibold text-white" style={{ background: color }}>{t.w}</button>)}
      </div>
      {res === null && <button className="btn-dark self-start" disabled={pool.length > 0} onClick={() => onAnswer(builderCorrect(picked.map((t) => t.w), x.s))}>Tekshirish</button>}
    </>
  )
}

function Fix({ x, res, onAnswer }) {
  const { words, bad } = fixParts(x.s)
  const [sel, setSel] = useState(null)
  return (
    <div className="flex flex-wrap gap-x-1 gap-y-2 text-[20px]" lang="en">
      {words.map((w, i) => (
        <button key={i} disabled={res !== null} onClick={() => { setSel(i); onAnswer(i === bad) }}
          className={`px-2 h-11 rounded-xl border-2 font-semibold ${res !== null && i === bad ? 'border-green-600 bg-green-50' : res === false && i === sel ? 'border-red-400 bg-red-50' : 'border-transparent bg-paper enabled:hover:border-ink'}`}>{w}</button>
      ))}
    </div>
  )
}

function Hear({ x, res, onAnswer, color }) {
  const [text, setText] = useState('')
  useEffect(() => { speak(x.s) }, [x])
  function check(e) {
    e.preventDefault()
    if (res !== null || !text.trim()) return
    const d = diffWords(x.s, text)
    onAnswer(d.score === d.total && !d.extra.length)
  }
  return (
    <form onSubmit={check} className="flex flex-col gap-4">
      <button type="button" onClick={() => speak(x.s)} className="w-20 h-20 rounded-full text-white grid place-items-center shadow-chunk" style={{ background: color }} aria-label="Qayta tinglash"><Icon name="speaker" size={34} /></button>
      <input className="input h-14 text-[18px]" lang="en" value={text} onChange={(e) => setText(e.target.value)} readOnly={res !== null} aria-label="Eshitgan gapingiz" placeholder="Eshitganingizni yozing" autoCapitalize="off" autoComplete="off" autoCorrect="off" spellCheck="false" />
      {res === null && <button className="btn-dark self-start" disabled={!text.trim()}>Tekshirish</button>}
    </form>
  )
}
