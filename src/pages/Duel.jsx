import { useEffect, useRef, useState } from 'react'
import { useApp } from '../App.jsx'
import { duelQuestions } from '../lib/quiz.js'
import * as E from '../lib/engine.js'
import { Icon, Bar } from '../components/ui.jsx'

const RIVALS = ['Jasur', 'Sevara', 'Bekzod', 'Nilufar', 'Diyor', 'Kamola', 'Otabek', 'Lola']
const SECONDS = 60

// 1v1 Bilim dueli: 60 soniya, 10 savol. Raqib — darajangizga moslashtirilgan sparring-raqib.
export default function Duel() {
  const { user, award, daily } = useApp()
  const [phase, setPhase] = useState('lobby')
  const [qs, setQs] = useState([]); const [i, setI] = useState(0)
  const [me, setMe] = useState(0); const [opp, setOpp] = useState(0); const [oppDone, setOppDone] = useState(0)
  const [left, setLeft] = useState(SECONDS); const [count, setCount] = useState(3)
  const [flash, setFlash] = useState(null); const [rival, setRival] = useState(RIVALS[0]); const [res, setRes] = useState(null)
  const timer = useRef(null); const oppTimer = useRef(null)
  const used = daily?.counts?.duel || 0
  const skill = 0.45 + (user.leagueTier || 1) * 0.07

  function start() {
    setQs(duelQuestions(user.grade)); setI(0); setMe(0); setOpp(0); setOppDone(0); setLeft(SECONDS); setRes(null)
    setRival(RIVALS[Math.floor(Math.random() * RIVALS.length)]); setCount(3); setPhase('count')
  }
  useEffect(() => {
    if (phase !== 'count') return
    if (count === 0) { setPhase('play'); return }
    const t = setTimeout(() => setCount(count - 1), 700); return () => clearTimeout(t)
  }, [phase, count])
  useEffect(() => {
    if (phase !== 'play') return
    timer.current = setInterval(() => setLeft((l) => l - 1), 1000)
    const oppStep = () => {
      oppTimer.current = setTimeout(() => {
        setOppDone((d) => { if (d >= 10) return d; if (Math.random() < skill) setOpp((o) => o + 1); return d + 1 })
        oppStep()
      }, 3200 + Math.random() * 3800)
    }
    oppStep()
    return () => { clearInterval(timer.current); clearTimeout(oppTimer.current) }
  }, [phase]) // eslint-disable-line
  useEffect(() => { if (phase === 'play' && (left <= 0 || i >= 10)) finish() }, [left, i]) // eslint-disable-line

  async function finish() {
    clearInterval(timer.current); clearTimeout(oppTimer.current)
    // Vaqt tugaguncha raqib qolgan savollarni ishlaydi
    let o = opp; for (let k = oppDone; k < (left > 0 ? Math.min(10, oppDone + Math.ceil((SECONDS - left) / 5)) : 10); k++) if (Math.random() < skill) o++
    o = Math.min(o, 10); setOpp(o)
    const win = me > o || (me === o && left > 0)
    setPhase('done')
    const r = await award({ activity: win ? 'duel_win' : 'duel_loss', accuracy: Math.round((me / 10) * 100) / 100, ref: 'duel-' + Date.now(), topic: 'Vocabulary' })
    setRes({ win, o, r })
  }
  function answer(k) {
    if (flash) return
    const ok = k === qs[i].answer
    if (ok) setMe((m) => m + 1)
    setFlash({ k, ok })
    setTimeout(() => { setFlash(null); setI((x) => x + 1) }, 450)
  }

  if (E.bandOf(user.grade) === 'kids') return <div className="card p-8">Duel 5-sinfdan boshlab ochiladi.</div>

  if (phase === 'lobby' || phase === 'done') return (
    <div className="flex flex-col gap-6">
      <div><p className="eyebrow">60 soniya · 10 savol</p><h1 className="text-4xl font-bold">1v1 Bilim dueli</h1></div>
      {res && (
        <div className={`rounded-[28px] p-8 flex flex-wrap items-center gap-6 ${res.win ? 'bg-lime' : 'bg-white border border-line'}`}>
          <div className="flex-1 min-w-[240px]">
            <p className="font-display text-5xl font-bold">{res.win ? 'G‘alaba!' : 'Mag‘lubiyat'}</p>
            <p className="mt-2 text-lg">Siz {me} : {res.o} {rival}</p>
            {res.r?.ok ? <p className="mt-1 font-semibold">+{res.r.xp} XP · +{res.r.coins} tanga</p> : <p className="mt-1">{res.r?.reason}</p>}
          </div>
          <button onClick={start} className="btn-dark h-14 px-7">{res.win ? 'Yana o‘ynash' : 'Revansh!'}</button>
        </div>
      )}
      <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr))]">
        <div className="bg-ink text-white rounded-[28px] p-8 flex flex-col gap-4">
          <Icon name="swords" size={40} className="text-lime" />
          <h2 className="text-2xl font-bold">Tezkor duel</h2>
          <p className="text-[#B7BED0]">Lug‘at va grammatika aralash. Ko‘proq to‘g‘ri javob bergan yutadi; teng bo‘lsa — tezroq tugatgan.</p>
          <div className="flex gap-4 text-sm"><span>G‘alaba: 30 XP / 10 tanga</span><span>Mag‘lubiyat: 10 XP / 2 tanga</span></div>
          <button onClick={start} disabled={used >= 10} className="btn-lime h-14 mt-2">{used >= 10 ? 'Bugungi limit (10) tugadi' : 'Raqib topish'}</button>
          <p className="text-[13px] text-[#B7BED0]">Bugun: {used} / 10 duel</p>
        </div>
        <div className="card p-8 flex flex-col gap-3">
          <h2 className="text-xl font-bold">Sinfdosh bilan jang</h2>
          <p className="text-muted">Sinfdoshingizni chaqirish — o‘qituvchi jonli o‘yin ochganda (Supabase Realtime ulanganida) ishlaydi. Hozircha sparring-raqib darajangizga moslashtirilgan.</p>
          <div className="mt-auto rounded-2xl bg-paper p-4 text-sm"><strong>Raqib kuchi:</strong> {Math.round(skill * 100)}% — ligangizga qarab oshadi.</div>
        </div>
      </div>
    </div>
  )

  if (phase === 'count') return <div className="card h-[420px] grid place-items-center"><div className="text-center"><p className="text-muted font-semibold">Raqib: {rival}</p><p key={count} className="font-display text-[120px] font-bold pop">{count || 'GO'}</p></div></div>

  const q = qs[Math.min(i, 9)]
  return (
    <div className="flex flex-col gap-5 max-w-[760px] mx-auto">
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
        <div><p className="font-semibold">Siz</p><p className="font-display text-4xl font-bold">{me}</p><Bar pct={me * 10} color="#4338CA" h={8} /></div>
        <div className={`w-20 h-20 rounded-full grid place-items-center font-display text-2xl font-bold ${left <= 10 ? 'bg-red-100 text-red-700' : 'bg-white border border-line'}`} aria-live="polite">{left}</div>
        <div className="text-right"><p className="font-semibold">{rival}</p><p className="font-display text-4xl font-bold">{opp}</p><Bar pct={opp * 10} color="#C2410C" h={8} /></div>
      </div>
      <div className="card p-8 flex flex-col gap-6">
        <p className="text-muted font-semibold text-center">{i + 1} / 10 · {q.topic}</p>
        <p className="font-display text-3xl font-bold text-center">{q.prompt}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {q.options.map((o, k) => (
            <button key={k} onClick={() => answer(k)} className={`min-h-[60px] rounded-2xl border-2 px-4 text-lg font-semibold ${flash && flash.k === k ? (flash.ok ? 'border-green-600 bg-green-50' : 'border-red-500 bg-red-50 shake') : flash && k === q.answer ? 'border-green-600' : 'border-line bg-white hover:border-ink'}`}>{o.label}</button>
          ))}
        </div>
      </div>
    </div>
  )
}
