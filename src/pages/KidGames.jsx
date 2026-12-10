import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useApp } from '../App.jsx'
import { primaryUnit } from '../data/primary/index.js'
import { Icon, speak, shuffle } from '../components/ui.jsx'
import { speak as sayAndWait, stopSpeaking } from '../lib/voice.js'
import { GAMES, loadStars, saveStars, singleWords, playable, memoryStars, whackStars } from '../lib/kidgames.js'

// 1–4-sinf o'yinlari: Wordwall, Lingokids, Duolingo ABC va LearnEnglish Kids'dagi sevimli o'yin turlari andozasida.
const Stars = ({ n, size = 'text-2xl' }) => <span className={size} aria-label={`${n} yulduz`}>{[1, 2, 3].map((k) => <span key={k} className={k <= n ? '' : 'opacity-25 grayscale'}>⭐</span>)}</span>

export default function KidGames() {
  const { grade: gradeParam, id } = useParams()
  const { user, award } = useApp()
  const u = primaryUnit(id)
  const [game, setGame] = useState(null)
  const [result, setResult] = useState(null)
  const [round, setRound] = useState(0)
  const [stars, setStars] = useState(loadStars)
  useEffect(() => () => stopSpeaking(), [])
  if (!u || u.review) return <Navigate to={gradeParam ? `/class/${gradeParam}` : '/app/learn'} />
  const back = gradeParam ? `/class/${gradeParam}` : '/app/learn'
  const list = GAMES.filter(([g]) => playable(u, g))
  const total = list.reduce((n, [g]) => n + (stars[`${u.id}:${g}`] || 0), 0)

  async function finish(n, note) {
    stopSpeaking()
    saveStars(`${u.id}:${game}`, n); setStars(loadStars())
    setResult({ n, note, r: null })
    if (n > 0) speak(n === 3 ? 'Excellent!' : n === 2 ? 'Well done!' : 'Good job!')
    if (user?.role === 'student' && n > 0) {
      const r = await award({ activity: 'lesson', accuracy: n / 3, ref: `kgame-${game}-${u.id}`, topic: 'Vocabulary' })
      setResult((x) => x && { ...x, r })
    }
  }
  const replay = () => { setResult(null); setRound((x) => x + 1) }

  if (game && result) {
    const meta = GAMES.find(([g]) => g === game)
    return (
      <div className="max-w-[640px] mx-auto card p-8 flex flex-col items-center gap-4 text-center">
        <span className="text-7xl pop" aria-hidden="true">{result.n === 3 ? '🏆' : result.n > 0 ? '🎉' : '💪'}</span>
        <h1 className="font-kid text-3xl font-bold">{result.n === 3 ? 'Ajoyib!' : result.n > 0 ? 'Barakalla!' : 'Yana bir urinib ko‘ring!'}</h1>
        <Stars n={result.n} size="text-4xl" />
        {result.note && <p className="text-muted">{result.note}</p>}
        {result.r?.ok && <p className="font-semibold">+{result.r.xp} XP · +{result.r.coins} tanga</p>}
        <div className="flex flex-wrap gap-3 justify-center mt-2">
          <button onClick={replay} className="kid-btn bg-grass text-white h-14 px-7 text-lg">{meta[1]} Yana o‘ynash</button>
          <button onClick={() => { setGame(null); setResult(null) }} className="kid-btn bg-sun text-[#0B1020] h-14 px-7 text-lg">🎮 Boshqa o‘yin</button>
        </div>
      </div>
    )
  }

  if (game) {
    const meta = GAMES.find(([g]) => g === game)
    const p = { u, onFinish: finish }
    return (
      <div className="flex flex-col gap-4 max-w-[760px] mx-auto w-full">
        <div className="flex items-center gap-3">
          <button onClick={() => { stopSpeaking(); setGame(null) }} className="btn-ghost h-11"><Icon name="arrow" size={16} className="rotate-180" />O‘yinlar</button>
          <h1 className="font-kid text-2xl font-bold flex-1">{meta[1]} {meta[2]}</h1>
        </div>
        {game === 'memory' && <Memory key={round} {...p} />}
        {game === 'balloons' && <Balloons key={round} {...p} />}
        {game === 'whack' && <Whack key={round} {...p} />}
        {game === 'letters' && <Letters key={round} {...p} />}
        {game === 'speak' && <SpeakGame key={round} {...p} />}
        {game === 'sing' && <Sing key={round} {...p} />}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <Link to={back} className="btn-ghost h-11 self-start"><Icon name="arrow" size={16} className="rotate-180" />Darslarga qaytish</Link>
      <section className="rounded-[28px] p-7 flex flex-wrap items-center gap-5" style={{ background: u.color + '26' }}>
        <span className="text-[72px] leading-none" aria-hidden="true">{u.emoji}</span>
        <div className="flex-1 min-w-[220px]">
          <p className="text-sm font-bold uppercase tracking-wide text-muted">{u.grade}-sinf · {u.n ? `Unit ${u.n}` : 'Welcome'}</p>
          <h1 className="text-4xl font-bold font-kid">🎮 {u.title}: o‘yinlar</h1>
          <p className="mt-1">Har bir o‘yin 3 yulduzgacha beradi. Hammasini yig‘ing!</p>
        </div>
        <div className="text-center"><p className="font-kid text-4xl font-bold">{total} / {list.length * 3}</p><p className="text-sm text-muted">yulduz</p>{total === list.length * 3 && <p className="font-kid font-bold pop">{u.emoji} Stiker sizniki!</p>}</div>
      </section>
      <ul className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(min(230px,100%),1fr))]">
        {list.map(([g, ic, name, desc]) => (
          <li key={g} className="h-full">
            <button onClick={() => setGame(g)} className="card w-full h-full p-5 text-left flex flex-col gap-2 hover:-translate-y-1 hover:border-ink transition min-h-[170px]">
              <span className="text-5xl bob" aria-hidden="true">{ic}</span>
              <span className="font-kid text-xl font-bold">{name}</span>
              <span className="text-muted text-[15px] flex-1">{desc}</span>
              <Stars n={stars[`${u.id}:${g}`] || 0} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

// ── 1. Xotira kartalari (Wordwall "Matching pairs" / Lingokids memory)
function Memory({ u, onFinish }) {
  const pairs = useMemo(() => shuffle(u.words).slice(0, 6), [u])
  const cards = useMemo(() => shuffle(pairs.flatMap((w, k) => [{ id: k + 'p', k, pic: true, w }, { id: k + 'w', k, pic: false, w }])), [pairs])
  const [open, setOpen] = useState([])
  const [done, setDone] = useState([])
  const [moves, setMoves] = useState(0)
  const busy = useRef(false)
  function flip(c) {
    if (busy.current || open.includes(c.id) || done.includes(c.k)) return
    if (!c.pic) speak(c.w.en)
    const now = [...open, c.id]
    setOpen(now)
    if (now.length < 2) return
    const m = moves + 1; setMoves(m)
    const [a, b] = now.map((x) => cards.find((y) => y.id === x))
    if (a.k === b.k) {
      speak(a.w.en)
      const d = [...done, a.k]; setDone(d); setOpen([])
      if (d.length === pairs.length) setTimeout(() => onFinish(memoryStars(m, pairs.length), `${m} ta urinish`), 700)
    } else { busy.current = true; setTimeout(() => { setOpen([]); busy.current = false }, 900) }
  }
  return (
    <div className="flex flex-col gap-4">
      <p className="text-muted">Ikki kartani oching: rasm va uning inglizcha nomi bir xil bo‘lsa — juft topildi! Urinishlar: <strong className="text-ink">{moves}</strong></p>
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
        {cards.map((c) => {
          const shown = open.includes(c.id) || done.includes(c.k)
          return (
            <button key={c.id} onClick={() => flip(c)} aria-label={shown ? (c.pic ? `Rasm: ${c.w.en}` : c.w.en) : 'Yopiq karta'}
              className={`aspect-[4/3] rounded-2xl grid place-items-center p-2 font-kid font-bold text-lg sm:text-xl transition ${done.includes(c.k) ? 'bg-green-100 text-green-800 pop' : shown ? 'bg-white border-2 border-ink' : 'bg-indigo text-white hover:-translate-y-1'}`}
              style={!shown ? { boxShadow: '0 5px 0 rgba(0,0,0,.2)' } : undefined}>
              {shown ? (c.pic ? <span className="text-5xl">{c.w.pic}</span> : c.w.en) : <span className="text-3xl">?</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}

// ── 2. Sharlarni yorish (Wordwall "Balloon pop" / Gus on the Go)
function Balloons({ u, onFinish }) {
  const ROUNDS = 8
  const order = useMemo(() => { const w = shuffle(u.words); return Array.from({ length: ROUNDS }, (_, k) => w[k % w.length]) }, [u])
  const [r, setR] = useState(0)
  const [lives, setLives] = useState(3)
  const [right, setRight] = useState(0)
  const [popped, setPopped] = useState(null)
  const [wrong, setWrong] = useState(null)
  const over = useRef(false)
  const target = order[r]
  const opts = useMemo(() => shuffle([target, ...shuffle(u.words.filter((w) => w.en !== target.en)).slice(0, 3)]), [r]) // eslint-disable-line
  useEffect(() => { const t = setTimeout(() => speak(target.en), 300); return () => clearTimeout(t) }, [r]) // eslint-disable-line
  const COLORS = ['#F25C54', '#2F7BF6', '#18794E', '#8B5CF6']
  function tap(w) {
    if (popped || over.current) return
    if (w.en === target.en) {
      setPopped(w.en); const rr = right + 1; setRight(rr)
      setTimeout(() => { setPopped(null); setWrong(null); if (r + 1 >= ROUNDS) { over.current = true; onFinish(lives, `${rr} / ${ROUNDS} to‘g‘ri`) } else setR(r + 1) }, 600)
    } else {
      setWrong(w.en); setTimeout(() => setWrong(null), 350)
      const l = lives - 1; setLives(l)
      if (l <= 0) { over.current = true; setTimeout(() => onFinish(right >= 5 ? 1 : 0, `${right} / ${ROUNDS} to‘g‘ri — yuraklar tugadi`), 500) }
    }
  }
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <button onClick={() => speak(target.en)} className="kid-btn bg-sky text-white h-14 px-5 inline-flex items-center gap-2 text-lg"><Icon name="speaker" size={22} />Tinglash</button>
        <span className="flex-1 text-muted">{r + 1} / {ROUNDS}</span>
        <span className="text-2xl" aria-label={`${lives} ta yurak`}>{[1, 2, 3].map((k) => <span key={k} className={k <= lives ? '' : 'opacity-20 grayscale'}>❤️</span>)}</span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-6 min-h-[260px] items-end">
        {opts.map((w, k) => (
          <button key={w.en + r} onClick={() => tap(w)} aria-label={w.en} className={`mx-auto flex flex-col items-center balloon ${popped === w.en ? 'popped' : ''} ${wrong === w.en ? 'shake' : ''}`} style={{ animationDelay: `${k * 0.25}s` }}>
            <span className="w-28 h-32 rounded-[50%] grid place-items-center text-5xl" style={{ background: COLORS[k], boxShadow: 'inset -10px -12px 0 rgba(0,0,0,.12)' }}>{w.pic}</span>
            <span className="w-px h-10 bg-muted" aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  )
}

// ── 3. Tez top! (Wordwall "Whack-a-mole")
function Whack({ u, onFinish }) {
  const SECONDS = 30
  const [left, setLeft] = useState(SECONDS)
  const [holes, setHoles] = useState(Array(6).fill(null))
  const [score, setScore] = useState(0)
  const [target, setTarget] = useState(() => shuffle(u.words)[0])
  const [flash, setFlash] = useState(null)
  const hits = useRef(0)
  const t = useRef(target); t.current = target
  const sc = useRef(0); sc.current = score
  useEffect(() => { speak(target.en) }, [target])
  useEffect(() => {
    const tick = setInterval(() => setLeft((x) => x - 1), 1000)
    const spawn = setInterval(() => {
      setHoles((h) => {
        const free = h.map((x, k) => (x ? -1 : k)).filter((k) => k >= 0); if (!free.length) return h
        const k = free[Math.floor(Math.random() * free.length)]
        const w = Math.random() < 0.5 ? t.current : shuffle(u.words)[0]
        const n = [...h]; n[k] = { w, at: Date.now() }; return n
      })
    }, 750)
    const clean = setInterval(() => setHoles((h) => h.map((x) => (x && Date.now() - x.at > 1500 ? null : x))), 250)
    return () => { clearInterval(tick); clearInterval(spawn); clearInterval(clean) }
  }, [u])
  useEffect(() => { if (left === 0) onFinish(whackStars(sc.current), `${sc.current} ball`) }, [left]) // eslint-disable-line
  function hit(k) {
    const x = holes[k]; if (!x || left <= 0) return
    const ok = x.w.en === target.en
    setFlash({ k, ok }); setTimeout(() => setFlash(null), 300)
    setHoles((h) => { const n = [...h]; n[k] = null; return n })
    if (ok) { setScore((s) => s + 1); hits.current++; if (hits.current % 3 === 0) setTarget(shuffle(u.words.filter((w) => w.en !== target.en))[0]) }
    else setScore((s) => Math.max(0, s - 1))
  }
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={() => speak(target.en)} className="kid-btn bg-grass text-white h-14 px-5 font-kid text-xl inline-flex items-center gap-2">Find: <span className="uppercase">{target.en}</span> <span aria-hidden="true">{target.pic}</span></button>
        <span className="flex-1" />
        <span className="font-kid text-2xl font-bold">⭐ {score}</span>
        <span className={`w-14 h-14 rounded-full grid place-items-center font-display text-xl font-bold ${left <= 5 ? 'bg-red-100 text-red-700' : 'bg-white border border-line'}`} role="timer">{Math.max(0, left)}</span>
      </div>
      <div className="grid grid-cols-3 gap-3 sm:gap-5 rounded-3xl p-4 sm:p-6" style={{ background: '#7BC96F' }}>
        {holes.map((x, k) => (
          <button key={k} onClick={() => hit(k)} aria-label={x ? x.w.en : 'Bo‘sh teshik'} className={`aspect-square rounded-full grid place-items-center overflow-hidden ${flash?.k === k ? (flash.ok ? 'ring-4 ring-sun' : 'ring-4 ring-red-500') : ''}`} style={{ background: '#5B3A1E', boxShadow: 'inset 0 10px 0 rgba(0,0,0,.3)' }}>
            {x && <span className="text-5xl sm:text-6xl pop">{x.w.pic}</span>}
          </button>
        ))}
      </div>
    </div>
  )
}

// ── 4. Harf terish (Duolingo ABC / Wordwall "Anagram")
function Letters({ u, onFinish }) {
  const words = useMemo(() => shuffle(singleWords(u.words)).slice(0, 5), [u])
  const [r, setR] = useState(0)
  const [picked, setPicked] = useState([])
  const [mistakes, setMistakes] = useState(0)
  const [bad, setBad] = useState(false)
  const [ok, setOk] = useState(false)
  const w = words[r]
  const word = w.en.toLowerCase()
  const tiles = useMemo(() => { let t = shuffle([...word].map((ch, k) => ({ ch, k }))); if (t.map((x) => x.ch).join('') === word) t = [...t.slice(1), t[0]]; return t }, [r]) // eslint-disable-line
  useEffect(() => { speak(w.en) }, [r]) // eslint-disable-line
  function tap(k, extra = 0) {
    if (ok || bad || picked.includes(k)) return
    const next = [...picked, k]; setPicked(next)
    if (next.length < word.length) return
    if (next.map((i) => tiles[i].ch).join('') === word) {
      setOk(true); speak(w.en)
      const m = mistakes + extra
      setTimeout(() => { setOk(false); setPicked([]); if (r + 1 >= words.length) onFinish(m === 0 ? 3 : m <= 2 ? 2 : 1, `${words.length} ta so‘z, ${m} ta xato/yordam`); else setR(r + 1) }, 900)
    } else { setMistakes((x) => x + 1); setBad(true); setTimeout(() => { setBad(false); setPicked([]) }, 600) }
  }
  function hint() {
    const need = word[picked.length]; const k = tiles.findIndex((x, i) => x.ch === need && !picked.includes(i))
    if (k >= 0) { setMistakes((m) => m + 1); tap(k, 1) }
  }
  return (
    <div className="flex flex-col items-center gap-5">
      <p className="text-muted">{r + 1} / {words.length}</p>
      <button onClick={() => speak(w.en)} className="text-[96px] leading-none" aria-label="Tinglash">{w.pic}</button>
      <p className="font-semibold text-lg">{w.uz}</p>
      <div className={`flex gap-2 ${bad ? 'shake' : ''}`} aria-live="polite">
        {[...word].map((_, k) => <span key={k} className={`w-10 h-14 sm:w-12 rounded-xl border-b-4 grid place-items-center font-kid text-3xl font-bold ${ok ? 'border-green-600 text-green-700' : bad ? 'border-red-500' : 'border-ink'}`}>{picked[k] != null ? tiles[picked[k]].ch : ''}</span>)}
      </div>
      <div className="flex flex-wrap gap-2 justify-center">
        {tiles.map((x, k) => <button key={k} disabled={picked.includes(k)} onClick={() => tap(k)} className="kid-btn w-14 h-14 bg-sun text-[#0B1020] text-3xl disabled:opacity-25">{x.ch}</button>)}
      </div>
      <div className="flex gap-3">
        <button onClick={() => setPicked(picked.slice(0, -1))} disabled={!picked.length || ok} className="btn-ghost h-11">⌫ O‘chirish</button>
        <button onClick={hint} disabled={ok} className="btn-ghost h-11">💡 Yordam</button>
      </div>
    </div>
  )
}

// ── 5. Gapir! (Lingokids / Duolingo — nutqni tanish; brauzer qo'llamasa o'zini baholash)
function SpeakGame({ u, onFinish }) {
  const words = useMemo(() => shuffle(u.words).slice(0, 5), [u])
  const SR = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition)
  const [r, setR] = useState(0)
  const [right, setRight] = useState(0)
  const [state, setState] = useState('idle') // idle | listening | ok | again
  const [heard, setHeard] = useState('')
  const [tries, setTries] = useState(0)
  const [manual, setManual] = useState(!SR)
  const rec = useRef(null)
  const w = words[r]
  useEffect(() => () => { try { rec.current?.abort() } catch (e) {} }, [])
  useEffect(() => { speak(w.en) }, [r]) // eslint-disable-line
  function next(ok) {
    const rr = right + (ok ? 1 : 0); setRight(rr)
    setTimeout(() => {
      setState('idle'); setHeard(''); setTries(0)
      if (r + 1 >= words.length) onFinish(rr === words.length ? 3 : rr >= 3 ? 2 : rr >= 1 ? 1 : 0, `${rr} / ${words.length} so‘z aytildi`)
      else setR(r + 1)
    }, ok ? 900 : 300)
  }
  function listen() {
    stopSpeaking()
    const x = new SR(); rec.current = x
    x.lang = 'en-US'; x.maxAlternatives = 5; x.interimResults = false
    x.onresult = (e) => {
      const alts = [...e.results[0]].map((a) => a.transcript.toLowerCase().replace(/[^a-z ]/g, '').trim())
      setHeard(alts[0] || '')
      const target = w.en.toLowerCase()
      if (alts.some((a) => a === target || a.includes(target))) { setState('ok'); speak('Great!'); next(true) }
      else { const t = tries + 1; setTries(t); setState('again'); if (t >= 2) next(false) }
    }
    x.onerror = (e) => { setState('idle'); if (['not-allowed', 'service-not-allowed', 'network', 'audio-capture'].includes(e.error)) setManual(true) }
    x.onend = () => setState((s) => (s === 'listening' ? 'idle' : s))
    setState('listening')
    try { x.start() } catch (e) { setState('idle'); setManual(true) }
  }
  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <p className="text-muted">{r + 1} / {words.length} · ⭐ {right}</p>
      <span className={`text-[110px] leading-none ${state === 'ok' ? 'pop' : ''}`} aria-hidden="true">{w.pic}</span>
      <p className="font-kid text-4xl font-bold">{w.en}</p>
      <p className="text-muted">{w.uz}</p>
      <button onClick={() => speak(w.en)} className="btn-ghost h-11"><Icon name="speaker" size={18} />Tinglash</button>
      {!manual ? (
        <div className="flex flex-col items-center gap-3">
          <button onClick={listen} disabled={state === 'listening' || state === 'ok'} className={`kid-btn h-20 w-20 rounded-full text-4xl text-white ${state === 'listening' ? 'bg-coral animate-pulse' : 'bg-grass'}`} aria-label="Mikrofon: so‘zni ayting">🎤</button>
          <button onClick={() => { try { rec.current?.abort() } catch (e) {} setState('idle'); setManual(true) }} className="text-sm text-muted underline">Mikrofon ishlamayaptimi?</button>
        </div>
      ) : (
        <div className="flex gap-3"><button onClick={() => { speak('Great!'); next(true) }} className="kid-btn bg-grass text-white h-14 px-6 text-lg">✅ Aytdim</button><button onClick={() => next(false)} className="btn-ghost h-14">O‘tkazib yuborish</button></div>
      )}
      <p className="min-h-6 font-semibold" aria-live="polite">
        {state === 'listening' && 'Eshityapman… so‘zni ayting'}
        {state === 'ok' && <span className="text-green-700">Zo‘r! To‘g‘ri aytdingiz 🎉</span>}
        {state === 'again' && <span className="text-red-700">Yana bir bor ayting{heard ? ` (eshitildi: “${heard}”)` : ''}</span>}
        {manual && state === 'idle' && <span className="text-muted text-sm font-normal">Tinglang, ovoz chiqarib ayting va “Aytdim”ni bosing.</span>}
      </p>
    </div>
  )
}

// ── 6. Qo'shiq aytamiz (LearnEnglish Kids songs — karaoke + tushib qolgan so'z)
function Sing({ u, onFinish }) {
  const lines = u.chant
  const [active, setActive] = useState(-1)
  const [stage, setStage] = useState('sing') // sing | quiz
  const [qi, setQi] = useState(0)
  const [right, setRight] = useState(0)
  const [pick, setPick] = useState(null)
  const stop = useRef(false)
  useEffect(() => () => { stop.current = true }, [])
  const quiz = useMemo(() => {
    const clean = (x) => x.replace(/[^a-z’']/gi, '')
    const all = [...new Set(lines.join(' ').split(/\s+/).map(clean).filter((x) => x.length >= 3))]
    return shuffle(lines).slice(0, 3).map((l) => {
      const cand = l.split(/\s+/).map(clean).filter((x) => x.length >= 3)
      const ans = cand[Math.floor(Math.random() * cand.length)]
      const opts = shuffle([ans, ...shuffle(all.filter((x) => x.toLowerCase() !== ans.toLowerCase())).slice(0, 2)])
      return { line: l, gap: l.replace(ans, '_____'), ans, opts }
    })
  }, [lines])
  async function sing() {
    stop.current = false
    for (let k = 0; k < lines.length; k++) {
      if (stop.current) break
      setActive(k)
      await sayAndWait(lines[k])
    }
    setActive(-1)
  }
  function choose(o) {
    if (pick) return
    const q = quiz[qi]; setPick(o)
    const ok = o === q.ans; const rr = right + (ok ? 1 : 0); setRight(rr)
    if (ok) speak(q.line)
    setTimeout(() => { setPick(null); if (qi + 1 >= quiz.length) onFinish(rr, `${rr} / ${quiz.length} to‘g‘ri`); else setQi(qi + 1) }, ok ? 1600 : 1000)
  }
  if (stage === 'sing') return (
    <div className="flex flex-col gap-4">
      <div className="rounded-3xl bg-[#FFF7E8] p-6 flex flex-col gap-2">
        {lines.map((l, k) => <p key={k} className={`font-kid text-2xl transition ${active === k ? 'text-indigo font-bold' : active >= 0 ? 'opacity-50' : ''}`}>{active === k ? '🎤 ' : ''}{l}</p>)}
      </div>
      <div className="flex flex-wrap gap-3">
        <button onClick={sing} disabled={active >= 0} className="kid-btn bg-sky text-white h-14 px-6 text-lg">▶ Birga kuylaymiz</button>
        <button onClick={() => { stop.current = true; stopSpeaking(); setActive(-1); setStage('quiz') }} className="kid-btn bg-sun text-[#0B1020] h-14 px-6 text-lg">Tayyorman → savollar</button>
      </div>
      <p className="text-sm text-muted">Avval 2–3 marta qo‘l harakatlari bilan birga kuylang. Keyin tushib qolgan so‘zlarni topasiz.</p>
    </div>
  )
  const q = quiz[qi]
  return (
    <div className="flex flex-col gap-5 items-center text-center">
      <p className="text-muted">{qi + 1} / {quiz.length}</p>
      <p className="font-kid text-3xl font-bold">{pick === q.ans ? q.line : q.gap}</p>
      <div className="flex flex-wrap gap-3 justify-center">
        {q.opts.map((o) => <button key={o} onClick={() => choose(o)} className={`kid-btn h-14 px-6 text-xl border-2 ${pick ? (o === q.ans ? 'bg-green-100 border-green-600 text-green-800' : o === pick ? 'bg-red-100 border-red-500 text-red-800 shake' : 'bg-white border-line text-ink') : 'bg-white border-line text-ink'}`}>{o}</button>)}
      </div>
    </div>
  )
}
