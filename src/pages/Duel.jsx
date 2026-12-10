import { useEffect, useRef, useState } from 'react'
import { MODE } from '../lib/api.js'
import { joinRoom, newRoomCode, cleanCode } from '../lib/live.js'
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
  const used = user.role === 'student' ? daily?.counts?.duel || 0 : 0
  const skill = 0.45 + (user.leagueTier || 1) * 0.07

  function start() {
    setQs(duelQuestions(user.grade >= 5 ? user.grade : 9)); setI(0); setMe(0); setOpp(0); setOppDone(0); setLeft(SECONDS); setRes(null)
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

  const [room, setRoom] = useState(null) // { code, host }
  const [joinCode, setJoinCode] = useState('')
  const isStudent = user.role === 'student'
  if (isStudent && E.bandOf(user.grade) === 'kids') return <div className="card p-8">Duel 5-sinfdan boshlab ochiladi.</div>
  if (room) return <LiveRoom code={room.code} host={room.host} onExit={() => setRoom(null)} />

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
          <h2 className="text-2xl font-bold">Tezkor duel (sparring)</h2>
          <p className="text-[#B7BED0]">Lug‘at va grammatika aralash. Ko‘proq to‘g‘ri javob bergan yutadi; teng bo‘lsa — tezroq tugatgan.</p>
          <div className="flex gap-4 text-sm"><span>G‘alaba: 30 XP / 10 tanga</span><span>Mag‘lubiyat: 10 XP / 2 tanga</span></div>
          <button onClick={start} disabled={used >= 10} className="btn-lime h-14 mt-2">{used >= 10 ? 'Bugungi limit (10) tugadi' : 'Raqib topish'}</button>
          {isStudent ? <p className="text-[13px] text-[#B7BED0]">Bugun: {used} / 10 duel · raqib kuchi {Math.round(skill * 100)}%</p> : <p className="text-[13px] text-[#B7BED0]">Sparring-raqib bilan mashq (ball faqat o‘quvchilarga yoziladi)</p>}
        </div>
        <div className="card p-8 flex flex-col gap-4">
          <Icon name="users" size={36} className="text-indigo" />
          <h2 className="text-2xl font-bold">Jonli xona: sinfdosh, ustoz, admin</h2>
          <p className="text-muted">Xona oching va kodini sinfdoshlaringizga yoki ustozingizga ayting. Bir vaqtda 2–30 kishi bir xil savollarni ishlaydi, natijalar jonli ko‘rinadi. Ustoz va adminlar ham qo‘shilib, o‘zini sinab ko‘radi.</p>
          <button onClick={() => setRoom({ code: newRoomCode(), host: true })} className="btn-dark h-12"><Icon name="plus" />Xona ochish</button>
          <form onSubmit={(e) => { e.preventDefault(); if (cleanCode(joinCode).length === 5) setRoom({ code: cleanCode(joinCode), host: false }) }} className="flex gap-2">
            <label className="sr-only" htmlFor="room-code">Xona kodi</label>
            <input id="room-code" className="input uppercase tracking-[.3em] font-bold" placeholder="KOD" maxLength={5} value={joinCode} onChange={(e) => setJoinCode(cleanCode(e.target.value))} autoComplete="off" />
            <button className="btn-ghost h-12 shrink-0" disabled={cleanCode(joinCode).length !== 5}>Qo‘shilish</button>
          </form>
          {MODE === 'demo' && <p className="text-[13px] text-muted">Demo rejimda xona faqat shu brauzerning boshqa tablari bilan ishlaydi.</p>}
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

// ───────── Jonli xona ─────────
const ROLE = { student: 'O‘quvchi', teacher: 'Ustoz', admin: 'Admin', parent: 'Ota-ona' }
const TAB = Math.random().toString(36).slice(2, 7)

function LiveRoom({ code, host, onExit }) {
  const { user, award } = useApp()
  const me = useRef({ id: MODE === 'demo' ? user.id + ':' + TAB : user.id, name: user.fullName, role: user.role }).current
  const [peers, setPeers] = useState([me])
  const [status, setStatus] = useState('connecting')
  const [grade, setGrade] = useState(user.grade >= 5 ? user.grade : 9)
  const [game, setGame] = useState(null) // { qs, at, sec }
  const [scores, setScores] = useState({})
  const [now, setNow] = useState(Date.now())
  const [i, setI] = useState(0); const [mine, setMine] = useState(0); const [flash, setFlash] = useState(null)
  const [result, setResult] = useState(null)
  const link = useRef(null)
  const t0 = useRef(0)

  useEffect(() => {
    link.current = joinRoom(code, me, {
      onPeers: setPeers,
      onStatus: setStatus,
      onMsg: (m) => {
        if (m.t === 'start') { setGame({ qs: m.qs, at: m.at, sec: m.sec }); setScores({}); setI(0); setMine(0); setResult(null) }
        if (m.t === 'score') setScores((s) => ({ ...s, [m.id]: m }))
      },
    })
    return () => link.current?.leave()
  }, [code]) // eslint-disable-line
  useEffect(() => { if (!game || result) return; const t = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(t) }, [game, result])

  const phase = !game ? 'wait' : result ? 'done' : now < game.at ? 'count' : 'play'
  const endAt = game ? game.at + game.sec * 1000 : 0
  const left = game ? Math.max(0, Math.ceil((endAt - now) / 1000)) : 0
  const board = E.duelRanking(peers, scores)
  const allDone = game && peers.length > 0 && peers.every((p) => scores[p.id]?.finished)

  function start() {
    const qs = duelQuestions(grade).map(({ prompt, options, answer, topic }) => ({ prompt, options, answer, topic }))
    link.current.send({ t: 'start', qs, at: Date.now() + 3500, sec: 60, by: me.name })
  }
  function send(score, answered, finished) {
    link.current.send({ t: 'score', id: me.id, name: me.name, role: me.role, score, answered, finished, ms: finished ? Date.now() - game.at : null })
  }
  function answer(k) {
    if (flash || phase !== 'play' || i >= 10) return
    const ok = k === game.qs[i].answer
    const sc = mine + (ok ? 1 : 0)
    setMine(sc); setFlash({ k, ok }); send(sc, i + 1, i + 1 >= 10)
    setTimeout(() => { setFlash(null); setI((x) => x + 1) }, 400)
  }
  // Tugash: vaqt chiqdi yoki hamma tugatdi → natija; o'quvchiga XP yoziladi
  useEffect(() => {
    if (!game || result || (now < endAt && !allDone)) return
    if (!scores[me.id]?.finished) send(mine, i, true)
    const rank = E.duelRanking(peers, { ...scores, [me.id]: { ...(scores[me.id] || {}), score: mine } })
    const pos = rank.findIndex((r) => r.id === me.id) + 1
    const win = pos === 1 && rank.length > 1
    setResult({ pos, win, r: null })
    if (user.role === 'student') award({ activity: win ? 'duel_win' : 'duel_loss', accuracy: Math.round((mine / 10) * 100) / 100, ref: 'live-' + code + '-' + game.at, topic: 'Vocabulary' }).then((r) => setResult((x) => ({ ...x, r })))
  }, [now, allDone]) // eslint-disable-line

  const Board = () => (
    <ol className="flex flex-col gap-2" aria-label="Natijalar">
      {board.map((r, k) => (
        <li key={r.id} className={`flex items-center gap-3 rounded-2xl px-4 py-3 ${r.id === me.id ? 'bg-indigo-soft' : 'bg-paper'}`}>
          <span className="w-8 font-display text-xl font-bold">{k + 1}</span>
          <span className="flex-1 min-w-0"><span className="font-semibold block truncate">{r.name}{r.id === me.id ? ' (siz)' : ''}</span><span className="text-[13px] text-muted">{ROLE[r.role] || r.role}{game ? ` · ${r.answered}/10 javob` : ''}</span></span>
          {game && <span className="font-display text-2xl font-bold">{r.score}</span>}
        </li>
      ))}
    </ol>
  )

  if (phase === 'wait') return (
    <div className="flex flex-col gap-5 max-w-[760px]">
      <button onClick={onExit} className="btn-ghost self-start h-10"><Icon name="back" size={18} />Chiqish</button>
      <div className="bg-ink text-white rounded-[28px] p-8 flex flex-wrap items-center gap-6">
        <div className="flex-1 min-w-[220px]">
          <p className="text-sm text-[#B7BED0] font-semibold">XONA KODI</p>
          <p className="font-display text-6xl font-bold tracking-[.2em] text-lime">{code}</p>
          <p className="text-[#B7BED0] mt-2">{host ? 'Kodni sinfdoshlaringiz va ustozingizga ayting. Hamma kirgach, o‘yinni boshlang.' : 'Xona egasi o‘yinni boshlashini kuting.'}</p>
        </div>
        {host && (
          <div className="flex flex-col gap-3">
            <label className="text-sm font-semibold text-[#B7BED0]" htmlFor="dg">Savollar darajasi</label>
            <select id="dg" value={grade} onChange={(e) => setGrade(+e.target.value)} className="input h-11 w-auto text-ink">{[5, 6, 7, 8, 9, 10, 11].map((g) => <option key={g} value={g}>{g}-sinf</option>)}</select>
            <button onClick={start} disabled={peers.length < 2 || status !== 'live'} className="btn-lime h-12">O‘yinni boshlash</button>
          </div>
        )}
      </div>
      {status === 'error' && <p role="alert" className="text-sm text-red-800 bg-red-50 rounded-xl px-3 py-2">Jonli ulanish o‘rnatilmadi. Internetni tekshirib, qayta kiring.</p>}
      <section className="card p-6 flex flex-col gap-3">
        <h2 className="text-xl font-bold">Xonada: {peers.length} kishi</h2>
        <Board />
        {peers.length < 2 && <p className="text-sm text-muted">Kamida 2 kishi kerak.</p>}
      </section>
    </div>
  )

  if (phase === 'count') return <div className="card h-[420px] grid place-items-center"><div className="text-center"><p className="text-muted font-semibold">Xona {code} · {peers.length} o‘yinchi</p><p key={Math.ceil((game.at - now) / 1000)} className="font-display text-[120px] font-bold pop">{Math.ceil((game.at - now) / 1000) || 'GO'}</p></div></div>

  if (phase === 'done') return (
    <div className="flex flex-col gap-5 max-w-[760px]">
      <div className={`rounded-[28px] p-8 flex flex-wrap items-center gap-6 ${result.win ? 'bg-lime text-ink' : 'card'}`}>
        <div className="flex-1 min-w-[220px]">
          <p className="font-display text-5xl font-bold">{result.win ? 'G‘alaba!' : `${result.pos}-o‘rin`}</p>
          <p className="mt-2 text-lg">{mine} / 10 to‘g‘ri</p>
          {result.r && (result.r.ok ? <p className="mt-1 font-semibold">+{result.r.xp} XP · +{result.r.coins} tanga</p> : <p className="mt-1">{result.r.reason}</p>)}
        </div>
        {host ? <button onClick={start} className="btn-dark h-14 px-7">Yana o‘ynash</button> : <p className="text-sm">Xona egasi yangi o‘yin boshlashi mumkin.</p>}
      </div>
      <section className="card p-6 flex flex-col gap-3"><h2 className="text-xl font-bold">Natijalar</h2><Board /></section>
      <button onClick={onExit} className="btn-ghost self-start">Xonadan chiqish</button>
    </div>
  )

  const q = game.qs[Math.min(i, 9)]
  return (
    <div className="flex flex-col lg:flex-row gap-5 items-start">
      <div className="flex-1 min-w-0 w-full flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <p className="font-semibold flex-1">Siz: <span className="font-display text-3xl font-bold">{mine}</span></p>
          <div className={`w-16 h-16 rounded-full grid place-items-center font-display text-2xl font-bold ${left <= 10 ? 'bg-red-100 text-red-700' : 'bg-white border border-line'}`} role="timer">{left}</div>
        </div>
        {i >= 10 ? <div className="card p-8 text-center"><p className="font-display text-3xl font-bold">Tugatdingiz!</p><p className="text-muted">Boshqalar tugatishini kuting…</p></div> : (
          <div className="card p-6 sm:p-8 flex flex-col gap-6">
            <p className="text-muted font-semibold text-center">{i + 1} / 10 · {q.topic}</p>
            <p className="font-display text-3xl font-bold text-center">{q.prompt}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {q.options.map((o, k) => (
                <button key={k} onClick={() => answer(k)} className={`min-h-[60px] rounded-2xl border-2 px-4 text-lg font-semibold ${flash && flash.k === k ? (flash.ok ? 'border-green-600 bg-green-50' : 'border-red-500 bg-red-50 shake') : flash && k === q.answer ? 'border-green-600' : 'border-line bg-white hover:border-ink'}`}>{o.label}</button>
              ))}
            </div>
          </div>
        )}
      </div>
      <aside className="lg:w-[320px] w-full card p-5 flex flex-col gap-3"><h2 className="font-bold text-lg">Jonli jadval</h2><Board /></aside>
    </div>
  )
}
