import { useEffect, useReducer, useRef, useState } from 'react'
import { MODE } from '../lib/api.js'
import { joinRoom, newRoomCode, cleanCode } from '../lib/live.js'
import { useApp } from '../App.jsx'
import { duelQuestions } from '../lib/quiz.js'
import { createDuel, LEAD_MS, BEAT_MS } from '../lib/duelSync.js'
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
  const timer = useRef(null); const oppTimer = useRef(null); const flashT = useRef(null)
  const oppRef = useRef({ score: 0, done: 0 }); const finished = useRef(false)
  const earns = E.EARNS_XP(user.role)
  const used = earns ? daily?.counts?.duel || 0 : 0
  const skill = 0.45 + (user.leagueTier || 1) * 0.07

  function start() {
    clearTimeout(flashT.current); setFlash(null)
    oppRef.current = { score: 0, done: 0 }; finished.current = false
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
    timer.current = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000)
    // Raqib: holat ref'da (state updater ichida yon ta'sir yo'q — StrictMode'da ball ikki marta qo'shilmaydi)
    const oppStep = () => {
      oppTimer.current = setTimeout(() => {
        const o = oppRef.current
        if (o.done < 10) { o.done += 1; if (Math.random() < skill) o.score += 1; setOpp(o.score); setOppDone(o.done) }
        oppStep()
      }, 3200 + Math.random() * 3800)
    }
    oppStep()
    return () => { clearInterval(timer.current); clearTimeout(oppTimer.current) }
  }, [phase]) // eslint-disable-line
  useEffect(() => { if (phase === 'play' && (left <= 0 || i >= 10)) finish() }, [left, i]) // eslint-disable-line

  async function finish() {
    if (finished.current) return
    finished.current = true
    clearInterval(timer.current); clearTimeout(oppTimer.current); clearTimeout(flashT.current); setFlash(null)
    // Siz erta tugatsangiz, raqib o'tgan vaqtga yarasha (taxminan 5 soniyada 1 savol) ishlagan deb hisoblanadi; vaqt tugasa — hammasini
    const o = oppRef.current
    const target = left > 0 ? Math.min(10, Math.max(o.done, Math.ceil((SECONDS - left) / 5))) : 10
    for (; o.done < target; o.done++) if (Math.random() < skill) o.score++
    setOpp(o.score); setOppDone(o.done)
    const win = me > o.score || (me === o.score && left > 0)
    const ref = 'duel-' + Date.now()
    setRes({ win, o: o.score, r: null, ref }); setPhase('done')
    const r = await award({ activity: win ? 'duel_win' : 'duel_loss', accuracy: Math.round((me / 10) * 100) / 100, ref, topic: 'Vocabulary' })
    setRes((x) => (x?.ref === ref ? { ...x, r } : x)) // shu orada yangi duel boshlangan bo'lsa — eski natija yozilmaydi
  }
  function answer(k) {
    if (flash || phase !== 'play' || i >= 10) return
    const ok = k === qs[i].answer
    if (ok) setMe((m) => m + 1)
    setFlash({ k, ok })
    flashT.current = setTimeout(() => { setFlash(null); setI((x) => x + 1) }, 450)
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
          {earns ? <p className="text-[13px] text-[#B7BED0]">Bugun: {used} / 10 duel · raqib kuchi {Math.round(skill * 100)}%</p> : <p className="text-[13px] text-[#B7BED0]">Sparring-raqib bilan mashq (ota-onalar uchun ball yozilmaydi)</p>}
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
// Har bir tab o'z id'siga ega: bitta hisob bilan ikki qurilmadan kirilsa ham ular aralashib ketmaydi
const TAB = Math.random().toString(36).slice(2, 7)

function LiveRoom({ code, host, onExit }) {
  const { user, award } = useApp()
  const me = useRef({ id: user.id + ':' + TAB, name: user.fullName, role: user.role, host }).current
  const [peers, setPeers] = useState([me])
  const [status, setStatus] = useState('connecting')
  const [grade, setGrade] = useState(user.grade >= 5 ? user.grade : 9)
  const [, rerender] = useReducer((x) => x + 1, 0)
  const [now, setNow] = useState(Date.now())
  const [flash, setFlash] = useState(null)
  const [reward, setReward] = useState(null) // { g, r }
  const link = useRef(null)
  const duel = useRef(null)
  const flashT = useRef(null)
  const ended = useRef(null) // qaysi o'yin (g) uchun yakun qayta ishlangan
  const peersRef = useRef(peers); peersRef.current = peers

  useEffect(() => {
    const d = createDuel({ me, host, send: (p) => link.current?.send(p), onChange: () => { setNow(Date.now()); rerender() } })
    duel.current = d
    link.current = joinRoom(code, me, {
      onPeers: setPeers,
      onStatus: (st) => { setStatus(st); if (st === 'live') d.hello() },
      onMsg: (m) => d.handle(m),
    })
    const hb = setInterval(() => d.beat(), BEAT_MS)
    return () => { clearInterval(hb); clearTimeout(flashT.current); link.current?.leave(); link.current = null }
  }, [code]) // eslint-disable-line

  const d = duel.current
  const game = d?.state.game || null
  const g = game?.g
  // Xona egasi keyinroq paydo bo'lsa (yoki qayta ulansa) — o'yin holatini yana so'raymiz
  const hostHere = peers.some((p) => p.host)
  useEffect(() => { if (!host && hostHere && status === 'live') duel.current?.hello() }, [hostHere, status]) // eslint-disable-line

  // Yangi o'yin: eski "flash" taymeri yangi o'yinga o'tib ketmasin
  useEffect(() => { clearTimeout(flashT.current); setFlash(null) }, [g])
  useEffect(() => { if (!game) return; const t = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(t) }, [g]) // eslint-disable-line

  const phase = d ? d.phase() : 'wait'
  const my = d?.state.my || { score: 0, answered: 0, finished: false }
  const scores = d?.state.scores || {}
  const allDone = !!game && d.allDone(peers)
  const over = phase === 'over' || (phase === 'play' && allDone)
  const left = game ? Math.max(0, Math.ceil((d.endAt() - now) / 1000)) : 0
  const board = E.duelRanking(peers, scores)
  const pos = board.findIndex((r) => r.id === me.id) + 1
  const win = pos === 1 && board.length > 1

  // Tugash: vaqt chiqdi yoki hamma tugatdi → yakuniy ball yuboriladi, ~2 soniyadan keyin (hamma ballari kelgach) XP yoziladi
  useEffect(() => {
    if (!over || !g || ended.current === g) return
    ended.current = g
    const dd = duel.current
    dd.finish()
    // Taymerlar ataylab tozalanmaydi: yakun har bir o'yin uchun bir marta ishlaydi (ended), ichida g tekshiriladi
    setTimeout(() => dd.state.game?.g === g && dd.finish(), 1500)
    setTimeout(() => {
      if (dd.state.game?.g !== g) return
      const rank = E.duelRanking(peersRef.current, dd.state.scores)
      const p = rank.findIndex((r) => r.id === me.id) + 1
      const w = p === 1 && rank.length > 1
      if (E.EARNS_XP(user.role)) award({ activity: w ? 'duel_win' : 'duel_loss', accuracy: Math.round((dd.state.my.score / 10) * 100) / 100, ref: 'live-' + code + '-' + g, topic: 'Vocabulary' }).then((r) => setReward({ g, r }))
    }, 2000)
  }, [over, g]) // eslint-disable-line

  function start() {
    const qs = duelQuestions(grade).map(({ prompt, options, answer, topic }) => ({ prompt, options, answer, topic }))
    setReward(null)
    duel.current.start(qs, 60)
  }
  function answer(k) {
    if (flash || over || !game) return
    const q = game.qs[my.answered]
    if (!q) return
    const ok = k === q.answer
    setFlash({ k, ok, n: my.answered })
    flashT.current = setTimeout(() => { setFlash(null); duel.current.answer(ok) }, 400)
  }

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
          <p className="text-[#B7BED0] mt-2">{host ? 'Kodni sinfdoshlaringiz va ustozingizga ayting. Hamma kirgach, o‘yinni boshlang.' : hostHere ? 'Xona egasi o‘yinni boshlashini kuting.' : 'Xona egasi hali xonada emas. Kod to‘g‘riligini tekshiring yoki xona egasi kirishini kuting.'}</p>
        </div>
        {host && (
          <div className="flex flex-col gap-3">
            <label className="text-sm font-semibold text-[#B7BED0]" htmlFor="dg">Savollar darajasi</label>
            <select id="dg" value={grade} onChange={(e) => setGrade(+e.target.value)} className="input h-11 w-auto text-ink">{[5, 6, 7, 8, 9, 10, 11].map((g) => <option key={g} value={g}>{g}-sinf</option>)}</select>
            <button onClick={start} disabled={peers.length < 2 || status !== 'live'} className="btn-lime h-12">O‘yinni boshlash</button>
          </div>
        )}
      </div>
      {status === 'connecting' && <p className="text-sm text-muted">Ulanmoqda…</p>}
      {status === 'error' && <p role="alert" className="text-sm text-red-800 bg-red-50 rounded-xl px-3 py-2">Jonli ulanish o‘rnatilmadi. Internetni tekshirib, qayta kiring.</p>}
      <section className="card p-6 flex flex-col gap-3">
        <h2 className="text-xl font-bold">Xonada: {peers.length} kishi</h2>
        <Board />
        {peers.length < 2 && <p className="text-sm text-muted">Kamida 2 kishi kerak.</p>}
      </section>
    </div>
  )

  if (phase === 'count') {
    const c = Math.min(Math.ceil(LEAD_MS / 1000), Math.max(0, Math.ceil((game.at - now) / 1000)))
    return <div className="card h-[420px] grid place-items-center"><div className="text-center"><p className="text-muted font-semibold">Xona {code} · {peers.length} o‘yinchi</p><p key={c} className="font-display text-[120px] font-bold pop">{c || 'GO'}</p></div></div>
  }

  if (over) {
    const r = reward?.g === g ? reward.r : null
    return (
      <div className="flex flex-col gap-5 max-w-[760px]">
        <div className={`rounded-[28px] p-8 flex flex-wrap items-center gap-6 ${win ? 'bg-lime text-ink' : 'card'}`}>
          <div className="flex-1 min-w-[220px]">
            <p className="font-display text-5xl font-bold">{win ? 'G‘alaba!' : `${pos}-o‘rin`}</p>
            <p className="mt-2 text-lg">{my.score} / 10 to‘g‘ri</p>
            {r && (r.ok ? <p className="mt-1 font-semibold">+{r.xp} XP · +{r.coins} tanga</p> : <p className="mt-1">{r.reason}</p>)}
          </div>
          {host ? <button onClick={start} className="btn-dark h-14 px-7" disabled={peers.length < 2}>Yana o‘ynash</button> : <p className="text-sm">Xona egasi yangi o‘yin boshlashi mumkin.</p>}
        </div>
        <section className="card p-6 flex flex-col gap-3"><h2 className="text-xl font-bold">Natijalar</h2><Board /></section>
        <button onClick={onExit} className="btn-ghost self-start">Xonadan chiqish</button>
      </div>
    )
  }

  const i = my.answered
  const q = game.qs[Math.min(i, game.qs.length - 1)]
  return (
    <div className="flex flex-col lg:flex-row gap-5 items-start">
      <div className="flex-1 min-w-0 w-full flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <p className="font-semibold flex-1">Siz: <span className="font-display text-3xl font-bold" data-testid="my-score">{my.score}</span></p>
          <div className={`w-16 h-16 rounded-full grid place-items-center font-display text-2xl font-bold ${left <= 10 ? 'bg-red-100 text-red-700' : 'bg-white border border-line'}`} role="timer">{left}</div>
        </div>
        {my.finished ? <div className="card p-8 text-center"><p className="font-display text-3xl font-bold">Tugatdingiz!</p><p className="text-muted">Boshqalar tugatishini kuting…</p></div> : (
          <div className="card p-6 sm:p-8 flex flex-col gap-6">
            <p className="text-muted font-semibold text-center">{i + 1} / 10 · {q.topic}</p>
            <p className="font-display text-3xl font-bold text-center" data-testid="question">{q.prompt}</p>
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
