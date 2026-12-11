import { useEffect, useMemo, useState } from 'react'
import { useApp } from '../App.jsx'
import { api } from '../lib/api.js'
import * as E from '../lib/engine.js'
import { allWordsFor, wordKey } from '../lib/quiz.js'
import { Icon, Bar, speak, shuffle } from '../components/ui.jsx'

const MY_UNIT = 'Mening so‘zlarim (o‘qishdan)'

// Lug'at: kartochkalar + Smart Review (xato qilingan so'zlar ertasi kuni qaytadi). 10 ta so'z = 1 lug'at mashqi.
export default function Words() {
  const { user, award } = useApp()
  const [mine, setMine] = useState([])
  useEffect(() => { api.myWords().then(setMine).catch(() => {}) }, [])
  const staff = E.isStaff(user.role)
  const [sg, setSg] = useState(() => (staff ? +localStorage.getItem('zis-staff-grade') || 9 : null))
  const pickSg = (g) => { setSg(g); try { localStorage.setItem('zis-staff-grade', String(g)) } catch (e) {} }
  const all = useMemo(() => [...allWordsFor(staff ? sg : E.learnGrade(user)), ...mine.map((w) => ({ en: w.en, uz: w.uz || '—', example: w.def, unit: MY_UNIT }))], [user.grade, user.role, sg, mine])
  const units = useMemo(() => [...new Set(all.map((w) => w.unit))], [all])
  const [reviews, setReviews] = useState({})
  const [mode, setMode] = useState('review')
  const [unit, setUnit] = useState(units[0])
  useEffect(() => { if (!units.includes(unit)) setUnit(units[0]) }, [units.join('|')]) // eslint-disable-line
  const [deck, setDeck] = useState([])
  const [i, setI] = useState(0); const [flip, setFlip] = useState(false); const [marks, setMarks] = useState({}); const [finished, setFinished] = useState(null)

  const [loaded, setLoaded] = useState(false)
  useEffect(() => { api.reviews().then((r) => { setReviews(r); setLoaded(true) }) }, [])
  const today = E.dayOf()
  const due = all.filter((w) => reviews[wordKey(w)] && reviews[wordKey(w)].due <= today)
  const weakest = all.filter((w) => reviews[wordKey(w)]?.wrong > 0).sort((a, b) => reviews[wordKey(b)].wrong - reviews[wordKey(a)].wrong).slice(0, 8)
  const learned = all.filter((w) => (reviews[wordKey(w)]?.box || 0) >= 3).length

  function start(m, u = unit) {
    let d = m === 'review' ? due : all.filter((w) => w.unit === u)
    if (m === 'review' && d.length < 10) d = [...d, ...shuffle(all.filter((w) => !reviews[wordKey(w)])).slice(0, 10 - d.length)]
    setDeck(shuffle(d).slice(0, 10)); setI(0); setFlip(false); setMarks({}); setFinished(null); setMode(m)
  }
  useEffect(() => { if (loaded) start('review') }, [loaded]) // eslint-disable-line

  async function mark(ok) {
    const w = deck[i]; const m = { ...marks, [i]: ok }; setMarks(m)
    await api.reviewWord(wordKey(w), ok)
    if (i + 1 < deck.length) { setI(i + 1); setFlip(false); return }
    const acc = Object.values(m).filter(Boolean).length / deck.length
    const r = await award({ activity: 'vocab', accuracy: Math.round(acc * 100) / 100, ref: 'vocab-' + deck.map((x) => x.en).sort().join('|'), topic: 'Vocabulary' })
    setFinished({ acc, r }); setReviews(await api.reviews())
  }

  const w = deck[i]
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap justify-between items-end gap-4">
        <div><p className="eyebrow">Smart Review · Leitner tizimi</p><h1 className="text-4xl font-bold">Lug‘at</h1></div>
        {staff && <label className="flex items-center gap-2 text-sm font-semibold">Sinf so‘zlari<select className="input h-10 w-auto" value={sg} onChange={(e) => pickSg(+e.target.value)}>{Array.from({ length: 11 }, (_, i) => <option key={i} value={i + 1}>{i + 1}-sinf</option>)}</select></label>}
        <div className="flex gap-2 flex-wrap">
          <span className="chip bg-orange-50 text-flame h-9">Takrorlash: {due.length}</span>
          <span className="chip bg-green-50 text-green-800 h-9">Yodlangan: {learned}/{all.length}</span>
          {mine.length > 0 && <button onClick={() => { setUnit(MY_UNIT); start('unit', MY_UNIT) }} className="chip bg-red-50 text-red-800 h-9">Mening so‘zlarim: {mine.length}</button>}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button onClick={() => start('review')} className={mode === 'review' ? 'btn-dark h-11' : 'btn-ghost h-11'}>Bugungi takrorlash</button>
        <label className="sr-only" htmlFor="unit">Mavzu</label>
        <select id="unit" value={unit} onChange={(e) => { setUnit(e.target.value); start('unit', e.target.value) }} className="input h-11 w-auto max-w-full">
          {units.map((u) => <option key={u}>{u}</option>)}
        </select>
      </div>

      {finished ? (
        <div className="card p-10 text-center flex flex-col items-center gap-3">
          <h2 className="text-3xl font-bold">{Math.round(finished.acc * 100)}% to‘g‘ri</h2>
          <p className="text-muted">Xato qilingan so‘zlar ertaga yana chiqadi. To‘g‘rilari 2, 4, 7, 15 kundan keyin.</p>
          <button className="btn-dark" onClick={() => start(mode)}>Yana 10 ta</button>
        </div>
      ) : w ? (
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1 flex flex-col gap-4">
            <Bar pct={(i / deck.length) * 100} />
            <button onClick={() => { setFlip(!flip); if (!flip) speak(w.en) }} aria-label="Kartani aylantirish" className="relative h-[320px] [perspective:1400px] w-full">
              <span className="flip absolute inset-0 block" style={{ transform: `rotateY(${flip ? 180 : 0}deg)` }}>
                <span className="face absolute inset-0 rounded-[28px] bg-white border-2 border-line flex flex-col items-center justify-center gap-3 p-6">
                  <span className="text-sm text-muted font-semibold">{w.unit}</span>
                  {w.pic && <span className="text-6xl">{w.pic}</span>}
                  <span className="font-display text-5xl font-bold text-center">{w.en}</span>
                  <span className="text-sm text-muted">bosib aylantiring</span>
                </span>
                <span className="face absolute inset-0 rounded-[28px] bg-indigo text-white flex flex-col items-center justify-center gap-3 p-6" style={{ transform: 'rotateY(180deg)' }}>
                  <span className="text-sm text-indigo-200 font-semibold">O‘zbekcha</span>
                  <span className="font-display text-4xl font-bold text-center">{w.uz}</span>
                  {w.example && <span className="text-lg text-indigo-100 text-center max-w-md">“{w.example}”</span>}
                </span>
              </span>
            </button>
            <div className="flex flex-wrap gap-3 justify-between items-center">
              <button onClick={() => speak(w.en)} className="btn-ghost h-12"><Icon name="speaker" />Tinglash</button>
              <span className="font-display font-bold text-lg">{i + 1} / {deck.length}</span>
              <div className="flex gap-2">
                <button onClick={() => mark(false)} className="btn h-12 bg-orange-100 text-orange-900">Yana takrorlash</button>
                <button onClick={() => mark(true)} className="btn h-12 bg-green-100 text-green-900">Bilaman</button>
              </div>
            </div>
          </div>
          <aside className="lg:w-[300px] card p-5 flex flex-col gap-3">
            <h2 className="font-bold text-lg">Eng ko‘p xato</h2>
            {weakest.length === 0 ? <p className="text-sm text-muted">Hali xato yo‘q — zo‘r!</p> : weakest.map((x) => (
              <div key={x.en} className="flex justify-between text-[15px] bg-paper rounded-xl px-3 py-2"><span className="font-semibold">{x.en}</span><span className="text-red-700 font-semibold">{reviews[wordKey(x)].wrong}×</span></div>
            ))}
          </aside>
        </div>
      ) : <div className="card p-10 text-center text-muted">Bugun takrorlash yo‘q. Mavzuni tanlang.</div>}
    </div>
  )
}
