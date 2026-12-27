import { useEffect, useMemo, useRef, useState } from 'react'
import { Icon } from './ui.jsx'
import { Diff } from './PracticeKit.jsx'
import { speak, stopSpeaking } from '../lib/voice.js'
import { diffWords } from '../lib/practice.js'
import * as P from '../lib/progress.js'
import { SHADOW_LINES, dailyPlan, essayStats, naturalize, tokenDiff, fillerParts, fillerCount } from '../lib/ieltsLab.js'

const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* xotira to'la */ } }
const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
const NAMES = { listening: 'Listening', reading: 'Reading', writing: 'Writing', speaking: 'Speaking' }
const getSR = () => typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition)
const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }

// ───────── Bugungi reja: maqsad + imtihon sanasi + eng zaif ko'nikma ─────────
export function DailyPlan({ rows, userId, onGo }) {
  const [goal, setGoal] = useState(() => P.getIeltsGoal(userId))
  const today = todayStr(), key = 'zis-ielts-today-' + userId
  const [done, setDone] = useState(() => { const d = read(key, {}); return d.date === today ? d.done || [] : [] })
  const skills = useMemo(() => P.skillBands(rows || []), [rows])
  const plan = dailyPlan(skills, goal)
  const overall = P.overallBand(skills)
  function saveGoal(g) { setGoal(g); P.setIeltsGoal(userId, g) }
  function toggle(i) { const next = done.includes(i) ? done.filter((x) => x !== i) : [...done, i]; setDone(next); write(key, { date: today, done: next }) }
  return (
    <section className="card p-6 flex flex-col gap-4" aria-labelledby="dp-h">
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[200px]">
          <h2 id="dp-h" className="text-2xl font-bold">Bugungi reja · {plan.minutes} daqiqa</h2>
          <p className="text-sm text-muted">{plan.gap === 0 ? 'Maqsadga yetgansiz — reja shaklni saqlashga qaratilgan.' : `${plan.dated ? plan.days + ' kun qoldi' : 'Imtihon sanasini belgilang'}, ${plan.gap} bandga ko‘tarilish kerak. Eng zaif ko‘nikma birinchi turadi, vazifalar har kuni almashadi.`}</p>
        </div>
        <label className="flex flex-col gap-1 text-sm font-semibold">Maqsad
          <select className="input h-10 w-28" value={goal.band} onChange={(e) => saveGoal({ ...goal, band: +e.target.value })}>{P.BAND_STEPS.slice(2).map((b) => <option key={b} value={b}>{b.toFixed(1)}</option>)}</select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold">Imtihon sanasi
          <input type="date" className="input h-10 w-44" value={goal.date} min={today} onChange={(e) => saveGoal({ ...goal, date: e.target.value })} />
        </label>
        <div className="rounded-2xl bg-paper px-4 py-2 text-center"><p className="text-[12px] text-muted">Taxminiy band</p><p className="font-display text-2xl font-bold">{overall ?? '—'}</p></div>
      </div>
      <ul className="flex flex-col">
        {plan.tasks.map((t, i) => (
          <li key={t.skill} className="flex items-center gap-3 border-t border-line py-3">
            <input id={'dp-' + i} type="checkbox" className="w-5 h-5 shrink-0 accent-[#0F766E]" checked={done.includes(i)} onChange={() => toggle(i)} />
            <label htmlFor={'dp-' + i} className={`flex-1 min-w-0 ${done.includes(i) ? 'line-through text-muted' : 'font-semibold'}`}>{t.text}
              <span className="block text-[13px] font-normal text-muted">{NAMES[t.skill]}{t.band != null ? ` · hozir ${t.band}` : ' · natija yo‘q'}</span></label>
            <button className="btn-ghost h-9 px-3 text-sm shrink-0" onClick={() => onGo(t.skill)}>Ochish<Icon name="arrow" size={16} /></button>
          </li>
        ))}
      </ul>
      {overall == null && <p className="text-[13px] text-muted">Umumiy band 4 ta ko‘nikmaning har biridan natija bo‘lganda chiqadi.</p>}
    </section>
  )
}

// ───────── Listening: Shadowing — eshit, takrorla yoki yoz ─────────
export function ShadowLab() {
  const SR = getSR()
  const [i, setI] = useState(0)
  const [rate, setRate] = useState(1)
  const [hide, setHide] = useState(true)
  const [mode, setMode] = useState(SR ? 'voice' : 'type')
  const [scores, setScores] = useState(() => read('zis-ielts-shadow', {}))
  const [res, setRes] = useState(null)
  const [msg, setMsg] = useState('')
  const [typed, setTyped] = useState('')
  useEffect(() => () => stopSpeaking(), [])
  const line = SHADOW_LINES[i]
  function go(k) { setI(k); setRes(null); setMsg(''); setTyped(''); speak(SHADOW_LINES[k], { rate }) }
  function grade(r) {
    setRes(r); setMsg('')
    const pct = Math.round((r.score / r.total) * 100), next = { ...scores, [i]: Math.max(pct, scores[i] || 0) }
    setScores(next); write('zis-ielts-shadow', next)
  }
  function listen() {
    const r = new SR(); r.lang = 'en-GB'; r.maxAlternatives = 3
    setMsg('Gapiring…'); setRes(null)
    r.onresult = (ev) => grade([...ev.results[0]].map((a) => diffWords(line, a.transcript)).reduce((b, x) => (x.score > b.score ? x : b)))
    r.onerror = (ev) => setMsg(ev.error === 'not-allowed' ? 'Mikrofonga ruxsat bering.' : 'Eshitilmadi, qayta urinib ko‘ring.')
    r.onend = () => setMsg((m) => (m === 'Gapiring…' ? 'Eshitilmadi, qayta urinib ko‘ring.' : m))
    r.start()
  }
  const pct = res ? Math.round((res.score / res.total) * 100) : null
  return (
    <div className="flex flex-col lg:flex-row gap-5 items-start">
      <ol className="flex-1 min-w-0 w-full card p-4 flex flex-col gap-2" aria-label="Gaplar">
        {SHADOW_LINES.map((s, k) => (
          <li key={k}>
            <button onClick={() => go(k)} aria-current={k === i} className={`w-full text-left flex items-center gap-3 rounded-2xl border p-3 transition ${k === i ? 'border-teal bg-[#E6F6F3]' : 'border-line hover:border-ink'}`}>
              <span className="w-7 h-7 shrink-0 rounded-full bg-paper grid place-items-center text-[13px] font-bold">{k + 1}</span>
              <span className={`flex-1 min-w-0 ${hide && scores[k] == null ? 'blur-sm select-none' : ''}`}>{s}</span>
              {scores[k] != null && <span className={`text-sm font-bold ${scores[k] >= 90 ? 'text-green-700' : 'text-red-700'}`}>{scores[k]}%</span>}
            </button>
          </li>
        ))}
      </ol>
      <div className="lg:w-[420px] w-full card p-6 flex flex-col gap-4 lg:sticky lg:top-[88px]">
        <div>
          <h2 className="text-xl font-bold">Shadowing · {i + 1}-gap</h2>
          <p className="text-sm text-muted">Gapni eshiting va xuddi shunday takrorlang. Har so‘z tekshiriladi, tushib qolgani qizil chiqadi.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {[[0.8, '0.8×'], [1, '1×'], [1.15, '1.15×']].map(([v, l]) => <button key={v} onClick={() => setRate(v)} aria-pressed={rate === v} className={`chip h-9 ${rate === v ? 'bg-ink text-white' : 'bg-paper'}`}>{l}</button>)}
          <label className="chip h-9 bg-paper cursor-pointer"><input type="checkbox" checked={hide} onChange={(e) => setHide(e.target.checked)} />Matnni yashirish</label>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn-ghost h-11" onClick={() => speak(line, { rate })}><Icon name="speaker" />Tinglash</button>
          <button className="btn-ghost h-11" onClick={() => speak(line, { rate: 0.7 })}>Sekin</button>
          {mode === 'voice' && <button className="btn-dark h-11" onClick={listen}><Icon name="mic" />Takrorlash</button>}
        </div>
        <div className="flex gap-2 text-sm">
          {SR && <button onClick={() => setMode('voice')} aria-pressed={mode === 'voice'} className={`chip ${mode === 'voice' ? 'bg-ink text-white' : 'bg-paper'}`}>Ovozda</button>}
          <button onClick={() => setMode('type')} aria-pressed={mode === 'type'} className={`chip ${mode === 'type' ? 'bg-ink text-white' : 'bg-paper'}`}>Yozib (diktant)</button>
        </div>
        {mode === 'type' && (
          <form onSubmit={(e) => { e.preventDefault(); if (typed.trim()) grade(diffWords(line, typed)) }} className="flex gap-2">
            <label htmlFor="sh-typed" className="sr-only">Eshitganingiz</label>
            <input id="sh-typed" className="input h-11" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Eshitganingizni yozing" autoComplete="off" />
            <button className="btn-indigo h-11 shrink-0">Tekshirish</button>
          </form>
        )}
        {!SR && <p className="text-sm text-amber-900 bg-amber-50 rounded-xl px-3 py-2">Ovozda takrorlash Chrome yoki Edge’da ishlaydi. Bu yerda diktant rejimidan foydalaning.</p>}
        {msg && <p role="status" className="text-sm font-semibold text-muted">{msg}</p>}
        {res && (
          <div className="flex flex-col gap-2">
            <Diff r={res} />
            <p className={`font-semibold ${pct >= 90 ? 'text-green-700' : 'text-red-700'}`}>{pct}% {pct >= 90 ? '— zo‘r, keyingi gapga o‘ting.' : '— gapni qayta tinglab, yana urinib ko‘ring.'}</p>
            {i < SHADOW_LINES.length - 1 && <button className="btn-ghost h-10 self-start" onClick={() => go(i + 1)}>Keyingi gap<Icon name="arrow" size={16} /></button>}
          </div>
        )}
      </div>
    </div>
  )
}

// ───────── Reading: matnni marker bilan belgilash (DOM'ni o'zgartirmaydi — CSS Highlight API) ─────────
export function useMarker(ref) {
  const ranges = useRef([])
  const [count, setCount] = useState(0)
  const ok = typeof CSS !== 'undefined' && !!CSS.highlights && typeof Highlight !== 'undefined'
  useEffect(() => () => { if (ok) CSS.highlights.delete('ielts-mark') }, [ok])
  function mark() {
    const s = window.getSelection()
    if (!ok || !s || !s.rangeCount || s.isCollapsed || !ref.current?.contains(s.anchorNode)) return
    ranges.current.push(s.getRangeAt(0).cloneRange())
    CSS.highlights.set('ielts-mark', new Highlight(...ranges.current)); s.removeAllRanges(); setCount(ranges.current.length)
  }
  function clear() { ranges.current = []; if (ok) CSS.highlights.delete('ielts-mark'); setCount(0) }
  return { ok, mark, clear, count }
}
export function MarkerBar({ m }) {
  if (!m.ok) return null
  return (
    <div className="flex flex-wrap items-center gap-2 mb-3">
      {/* pointerdown'ni to'xtatamiz — aks holda tugma bosilganda belgilangan matn yo'qoladi */}
      <button className="chip h-9 bg-[#FDE68A] text-[#0b1020]" onPointerDown={(e) => e.preventDefault()} onClick={m.mark}>Belgilash</button>
      {m.count > 0 && <button className="chip h-9 bg-paper" onClick={m.clear}>Tozalash ({m.count})</button>}
      <span className="text-[13px] text-muted">Dalil bo‘lishi mumkin gapni belgilab, “Belgilash”ni bosing.</span>
    </div>
  )
}

// ───────── Writing: imtihon taymeri ─────────
export function ExamTimer({ minutes }) {
  const full = minutes * 60
  const [left, setLeft] = useState(full)
  const [on, setOn] = useState(false)
  useEffect(() => { setLeft(full); setOn(false) }, [full])
  useEffect(() => {
    if (!on) return
    const t = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000)
    return () => clearInterval(t)
  }, [on])
  useEffect(() => { if (left === 0) setOn(false) }, [left])
  const label = on ? 'Pauza' : left === full ? 'Taymer' : left === 0 ? 'Qayta' : 'Davom'
  return (
    <div className="flex items-center gap-2">
      <span className={`font-display text-2xl font-bold tabular-nums ${left === 0 ? 'text-red-700' : left < 300 ? 'text-amber-800' : ''}`} aria-live={left === 0 ? 'assertive' : 'off'}>{left === 0 ? 'Vaqt tugadi' : mmss(left)}</span>
      <button className="btn-ghost h-9 px-3 text-sm" onClick={() => { if (left === 0) setLeft(full); setOn(left === 0 ? true : !on) }}><Icon name="clock" size={16} />{label}</button>
    </div>
  )
}

// ───────── Writing: statistikalar va "tabiiyroq variant" bilan yonma-yon taqqoslash ─────────
export function WritingExtras({ text, res }) {
  const st = useMemo(() => essayStats(text), [text])
  const nat = useMemo(() => naturalize(text, res?.mistakes || []), [text, res])
  const diff = useMemo(() => tokenDiff(text, nat.text), [text, nat])
  const changed = nat.text !== text
  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        {[['Lug‘at murakkabligi', st.vocab], ['Grammatik xatolar', res?.mistakes?.length ?? 0], ['Takror so‘zlar', st.repeats.length], ['Bog‘lovchilar', st.linkers.length]].map(([k, v]) => (
          <div key={k} className="card p-4"><p className="text-[13px] text-muted">{k}</p><p className="font-display text-2xl font-bold">{v}</p></div>
        ))}
      </div>
      <div className="card p-5 flex flex-col gap-3">
        {st.repeats.length > 0 && <div><p className="font-semibold mb-2">Ko‘p takrorlangan so‘zlar — sinonim toping</p><div className="flex flex-wrap gap-2">{st.repeats.map(([w, c]) => <span key={w} className="chip bg-red-50 text-red-800">{w} ×{c}</span>)}</div></div>}
        <div><p className="font-semibold mb-1">Ishlatilgan bog‘lovchilar</p><p className="text-sm text-muted">{st.linkers.join(', ') || 'Yo‘q — However, Moreover, As a result kabi so‘zlar qo‘shing.'}</p></div>
      </div>
      <section className="card p-5 flex flex-col gap-3" aria-labelledby="nat-h">
        <h3 id="nat-h" className="text-lg font-bold">Tabiiyroq variant bilan taqqoslash</h3>
        {changed ? <>
          <p className="text-sm text-muted">Yashil — qo‘shildi, qizil — olib tashlandi. {nat.notes.length} ta o‘zgarish.</p>
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="min-w-0"><p className="text-[13px] font-bold text-muted mb-1">SIZNING INSHONGIZ · {st.words} so‘z</p><p className="whitespace-pre-wrap break-words leading-relaxed">{text}</p></div>
            <div className="min-w-0"><p className="text-[13px] font-bold text-muted mb-1">YAXSHILANGAN</p>
              <p className="whitespace-pre-wrap break-words leading-relaxed">{diff.map((d, k) => d.op === 'same' ? d.t : d.op === 'del' ? <del key={k} className="bg-red-100 text-red-800 rounded px-0.5 mr-1">{d.t}</del> : <ins key={k} className="bg-green-100 text-green-900 no-underline rounded px-0.5">{d.t}</ins>)}</p></div>
          </div>
          <ul className="text-sm flex flex-col gap-1 border-t border-line pt-3">{nat.notes.map((n, k) => <li key={k}><s className="text-red-700">{n.bad}</s> → <strong className="text-green-700">{n.good}</strong>{n.why && ` — ${n.why}`}</li>)}</ul>
        </> : <p className="text-sm text-muted">Avtomatik almashtiriladigan ibora topilmadi — yuqoridagi tavsiyalarga e’tibor bering.</p>}
      </section>
    </div>
  )
}

// ───────── Speaking: transkriptda to'ldiruvchi so'zlarni belgilash ─────────
export function FillerText({ text }) {
  const n = fillerCount(text)
  return <>
    <p className="text-[15px] leading-relaxed mt-2">{fillerParts(text).map((p, k) => (p.filler ? <mark key={k} className="bg-amber-100 text-amber-900 rounded px-0.5">{p.t}</mark> : p.t))}</p>
    {n > 0 && <p className="text-[13px] text-muted mt-2">Sariq — to‘ldiruvchi so‘zlar ({n} ta). Ularning o‘rniga qisqa pauza qiling.</p>}
  </>
}
