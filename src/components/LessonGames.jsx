import { useEffect, useMemo, useRef, useState } from 'react'
import { Icon, shuffle, tone } from './ui.jsx'
import { speak, stopSpeaking, ttsSupported } from '../lib/voice.js'
import { useApp } from '../App.jsx'
import { EARNS_XP } from '../lib/engine.js'
import { GAME_META, availableGames, lessonSentences, tiles, builderCorrect, compareWords, blitzPool, comboPoints, starsFor, leitner, reviewOrder, isDue } from '../lib/lessonGames.js'

// ── Saqlash (foydalanuvchi bo'yicha, shu brauzerda) ──
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch (e) { return d } }
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} }
export const deckKey = (uid) => 'zis-deck:' + (uid || 'guest')
const starKey = (uid) => 'zis-gstars:' + (uid || 'guest')
export const loadDeck = (uid) => load(deckKey(uid), {})
export const loadGameStars = (uid) => load(starKey(uid), {})
export function dueCount(uid, vocab) { const d = loadDeck(uid); return vocab.filter(([en]) => isDue(d[en.toLowerCase()])).length }

const SR = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null
const Stars = ({ n }) => <span aria-label={`${n} yulduz`}>{[1, 2, 3].map((k) => <span key={k} className={k <= n ? '' : 'opacity-25 grayscale'}>⭐</span>)}</span>

// Dars ichidagi o'yinlar bloki
export default function LessonGames({ lesson, userId, color }) {
  const [game, setGame] = useState(null)
  const [result, setResult] = useState(null)
  const [round, setRound] = useState(0)
  const [stars, setStars] = useState(() => loadGameStars(userId))
  const { user, award } = useApp() || {}
  const list = useMemo(() => availableGames(lesson, { canListen: ttsSupported(), canSpeak: !!SR }), [lesson])
  const ref = useRef(null)
  useEffect(() => () => stopSpeaking(), [])
  if (!list.length) return null

  function finish(pct, note) {
    stopSpeaking()
    const n = starsFor(pct), k = `${lesson.id}:${game}`
    const all = loadGameStars(userId); if (n > (all[k] || 0)) { all[k] = n; store(starKey(userId), all); setStars(all) }
    setResult({ n, pct, note })
    // O'yin uchun XP ('so‘z o‘yini' limiti: kuniga 5 ta)
    if (pct > 0 && award && EARNS_XP(user?.role)) award({ activity: 'vocab', accuracy: Math.round(pct) / 100, ref: `game-${lesson.id}-${game}`, topic: 'Vocabulary' }).catch(() => {})
  }
  const open = (g) => { setGame(g); setResult(null); setRound((x) => x + 1); setTimeout(() => ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50) }
  const total = list.reduce((s, g) => s + (stars[`${lesson.id}:${g}`] || 0), 0)
  const p = { lesson, userId, color, onFinish: finish }
  const k = game + round

  return (
    <section ref={ref} className="card p-6 flex flex-col gap-4 scroll-mt-24" aria-labelledby="games-h">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id="games-h" className="text-xl font-bold">🎮 O‘yinlar bilan mustahkamlash</h3>
        <span className="text-sm font-semibold text-muted">⭐ {total} / {list.length * 3}</span>
      </div>
      {!game && <p className="text-[15px] text-muted -mt-2">Qisqa o‘yinlar xotirada uzoq saqlanishga yordam beradi: avval eslab ko‘ring, keyin tekshiring.</p>}
      {!game && (
        <div className="grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(min(200px,100%),1fr))]">
          {list.map((g) => (
            <button key={g} onClick={() => open(g)} className="rounded-2xl border-2 border-line bg-white hover:border-ink p-4 text-left flex flex-col gap-1 transition">
              <span className="text-3xl" aria-hidden="true">{GAME_META[g][0]}</span>
              <span className="font-bold">{GAME_META[g][1]}</span>
              <span className="text-[13px] text-muted leading-snug">{GAME_META[g][2]}</span>
              <span className="text-sm mt-1"><Stars n={stars[`${lesson.id}:${g}`] || 0} /></span>
            </button>
          ))}
        </div>
      )}
      {game && !result && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <button className="btn-ghost h-10" onClick={() => { stopSpeaking(); setGame(null) }}><Icon name="back" size={18} />O‘yinlar</button>
            <p className="font-bold text-lg">{GAME_META[game][0]} {GAME_META[game][1]}</p>
          </div>
          {game === 'cards' && <Cards key={k} {...p} vocab={lesson.vocab} />}
          {game === 'match' && <Match key={k} {...p} />}
          {game === 'builder' && <Builder key={k} {...p} />}
          {game === 'dictation' && <Dictation key={k} {...p} />}
          {game === 'speak' && <Speak key={k} {...p} />}
          {game === 'blitz' && <Blitz key={k} {...p} />}
        </div>
      )}
      {game && result && (
        <div className="rounded-2xl p-6 flex flex-col items-center gap-3 text-center" style={{ background: color + '14' }}>
          <span className="text-6xl pop" aria-hidden="true">{result.n === 3 ? '🏆' : result.n > 0 ? '🎉' : '💪'}</span>
          <p className="text-2xl font-bold">{result.n === 3 ? 'Ajoyib!' : result.n > 0 ? 'Barakalla!' : 'Yana bir urinib ko‘ring!'}</p>
          <p className="text-3xl"><Stars n={result.n} /></p>
          <p className="text-muted">{result.note || `Natija: ${result.pct}%`}</p>
          <div className="flex flex-wrap gap-3 justify-center">
            <button className="btn-dark" onClick={() => open(game)}>Yana o‘ynash</button>
            <button className="btn-ghost" onClick={() => { setGame(null); setResult(null) }}>Boshqa o‘yin</button>
          </div>
        </div>
      )}
    </section>
  )
}

// ── 🃏 Kartochkalar (Leitner) ──
export function Cards({ vocab, userId, color, onFinish, limit = 20 }) {
  const [queue, setQueue] = useState(() => {
    const deck = loadDeck(userId)
    const byKey = Object.fromEntries(vocab.map((v) => [v[0].toLowerCase(), v]))
    return reviewOrder(Object.keys(byKey), deck).slice(0, limit).map((k) => byKey[k])
  })
  const [total] = useState(queue.length)
  const [flip, setFlip] = useState(false)
  const firstTry = useRef(0)
  const seen = useRef(new Set())
  const card = queue[0]
  useEffect(() => { if (card) speak(card[0]) }, [card]) // eslint-disable-line
  if (!card) return null
  function mark(ok) {
    const key = card[0].toLowerCase()
    if (!seen.current.has(key)) {
      // Faqat birinchi javob Leitner qutisini o'zgartiradi
      const deck = loadDeck(userId); deck[key] = leitner(deck[key], ok); store(deckKey(userId), deck)
      if (ok) firstTry.current++
      seen.current.add(key)
    }
    const next = ok ? queue.slice(1) : [...queue.slice(1), card] // bilmagani shu sessiyada yana chiqadi
    setFlip(false)
    if (!next.length) { const n = firstTry.current; onFinish(Math.round((n / total) * 100), `${total} ta so‘zdan ${n} tasini birinchi urinishda esladingiz. Bilmaganlaringiz keyingi safar oldinroq chiqadi.`); return }
    setQueue(next)
  }
  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-sm text-muted">Qolgan kartalar: {queue.length} · esladingiz: {firstTry.current}</p>
      <button onClick={() => setFlip(!flip)} className="w-full max-w-md min-h-[200px] rounded-[28px] border-2 p-6 grid place-items-center text-center transition pop" key={card[0] + flip} style={{ borderColor: color, background: flip ? color + '12' : 'var(--surface)' }} aria-label="Kartani aylantirish">
        <span>
          <span className="block font-display text-3xl sm:text-4xl font-bold">{flip ? card[1] : card[0]}</span>
          <span className="block text-sm text-muted mt-2">{flip ? card[0] : 'Tarjimasini eslang, keyin bosing'}</span>
        </span>
      </button>
      <div className="flex flex-wrap gap-3 justify-center">
        <button className="btn-ghost h-11" onClick={() => speak(card[0])}><Icon name="speaker" size={18} />Eshitish</button>
        {!flip ? <button className="btn-dark h-11" onClick={() => setFlip(true)}>Aylantirish</button> : (
          <>
            <button className="h-11 px-5 rounded-xl font-semibold bg-red-50 text-red-800 border border-red-200" onClick={() => mark(false)}>✗ Bilmadim</button>
            <button className="h-11 px-5 rounded-xl font-semibold bg-green-50 text-green-800 border border-green-200" onClick={() => mark(true)}>✓ Bildim</button>
          </>
        )}
      </div>
    </div>
  )
}

// ── 🧩 Juftini top ──
function Match({ lesson, color, onFinish }) {
  const pairs = useMemo(() => shuffle(lesson.vocab).slice(0, 6), [lesson])
  const left = useMemo(() => shuffle(pairs.map((p) => p[0])), [pairs])
  const right = useMemo(() => shuffle(pairs.map((p) => p[1])), [pairs])
  const [sel, setSel] = useState(null)
  const [done, setDone] = useState([])
  const [bad, setBad] = useState(null)
  const [miss, setMiss] = useState(0)
  const [t0] = useState(Date.now())
  function pickRight(uz) {
    if (!sel) return
    const ok = pairs.some(([en, u]) => en === sel && u === uz)
    if (ok) {
      const d = [...done, sel]; setDone(d); speak(sel); setSel(null)
      if (d.length === pairs.length) { const sec = Math.round((Date.now() - t0) / 1000); setTimeout(() => onFinish(Math.max(0, 100 - miss * 12), `${sec} soniya · ${miss} ta xato`), 400) }
    } else { setBad(uz); setMiss((m) => m + 1); setTimeout(() => setBad(null), 400) }
  }
  const cls = 'min-h-[52px] rounded-2xl border-2 px-3 py-2 font-semibold text-left transition'
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted">Chapdan so‘zni, keyin o‘ngdan tarjimasini bosing. Xatolar: {miss}</p>
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-2">{left.map((en) => <button key={en} disabled={done.includes(en)} onClick={() => setSel(en)} className={`${cls} ${done.includes(en) ? 'opacity-30 border-green-500' : sel === en ? 'bg-ink text-white border-ink' : 'border-line bg-white hover:border-ink'}`}>{en}</button>)}</div>
        <div className="flex flex-col gap-2">{right.map((uz) => { const used = pairs.some(([en, u]) => u === uz && done.includes(en)); return <button key={uz} disabled={used} onClick={() => pickRight(uz)} className={`${cls} ${used ? 'opacity-30 border-green-500' : bad === uz ? 'border-red-500 bg-red-50 shake' : 'border-line bg-white hover:border-ink'}`} style={sel && !used ? { borderColor: color + '66' } : undefined}>{uz}</button> })}</div>
      </div>
    </div>
  )
}

// ── 🧱 Gap tuzish ──
function Builder({ lesson, color, onFinish }) {
  const items = useMemo(() => shuffle(lessonSentences(lesson)).slice(0, 5), [lesson])
  const [k, setK] = useState(0)
  const [pool, setPool] = useState(() => tiles(items[0]).map((w, i) => ({ w, i })))
  const [picked, setPicked] = useState([])
  const [state, setState] = useState(null) // null | 'ok' | 'bad'
  const [score, setScore] = useState(0)
  const s = items[k]
  function check() {
    const ok = builderCorrect(picked.map((x) => x.w), s)
    setState(ok ? 'ok' : 'bad'); speak(s)
    if (ok) setScore((n) => n + 1)
  }
  function next() {
    const n = k + 1
    if (n >= items.length) { onFinish(Math.round((score / items.length) * 100), `${items.length} ta gapdan ${score} tasi to‘g‘ri.`); return }
    setK(n); setPool(tiles(items[n]).map((w, i) => ({ w, i }))); setPicked([]); setState(null)
  }
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted">{k + 1} / {items.length} · so‘zlarni to‘g‘ri tartibda bosing</p>
      <div className={`min-h-[64px] rounded-2xl border-2 border-dashed p-3 flex flex-wrap gap-2 ${state === 'ok' ? 'border-green-600 bg-green-50' : state === 'bad' ? 'border-red-400 bg-red-50' : 'border-line'}`} aria-label="Siz tuzgan gap">
        {picked.map((x) => <button key={x.i} disabled={!!state} onClick={() => { setPicked(picked.filter((y) => y !== x)); setPool([...pool, x]) }} className="px-3 h-10 rounded-xl bg-white border border-line font-semibold">{x.w}</button>)}
      </div>
      <div className="flex flex-wrap gap-2">
        {pool.map((x) => <button key={x.i} disabled={!!state} onClick={() => { setPool(pool.filter((y) => y !== x)); setPicked([...picked, x]) }} className="px-3 h-10 rounded-xl font-semibold text-white" style={{ background: color }}>{x.w}</button>)}
      </div>
      {state === 'bad' && <p className="text-[15px]"><strong className="text-red-800">To‘g‘ri gap:</strong> {s}</p>}
      {state === 'ok' && <p className="text-[15px] font-semibold text-green-800">✓ To‘g‘ri!</p>}
      <div className="flex gap-3">
        {!state ? <button className="btn-dark" disabled={pool.length > 0} onClick={check}><Icon name="check" />Tekshirish</button> : <button className="btn-dark" onClick={next}>Keyingisi<Icon name="arrow" /></button>}
        {!state && picked.length > 0 && <button className="btn-ghost" onClick={() => { setPool([...pool, ...picked]); setPicked([]) }}>Tozalash</button>}
      </div>
    </div>
  )
}

function Marks({ marks }) {
  return <p className="flex flex-wrap gap-1.5 text-[15px]">{marks.map((m, i) => <span key={i} className={`px-1.5 rounded ${m.ok ? 'bg-green-100 text-green-900' : 'bg-red-100 text-red-900 line-through decoration-2'}`}>{m.w}</span>)}</p>
}

// ── 🎧 Diktant ──
function Dictation({ lesson, color, onFinish }) {
  const items = useMemo(() => shuffle(lessonSentences(lesson)).slice(0, 4), [lesson])
  const [k, setK] = useState(0)
  const [text, setText] = useState('')
  const [res, setRes] = useState(null)
  const [sum, setSum] = useState(0)
  const s = items[k]
  useEffect(() => { speak(s) }, [s])
  function check() { const r = compareWords(text, s); setRes(r); setSum((x) => x + r.pct) }
  function next() {
    const n = k + 1
    if (n >= items.length) { onFinish(Math.round(sum / items.length), `O‘rtacha aniqlik: ${Math.round(sum / items.length)}%`); return }
    setK(n); setText(''); setRes(null)
  }
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted">{k + 1} / {items.length} · tinglang va yozing (tinish belgilari hisobga olinmaydi)</p>
      <div className="flex gap-3 flex-wrap">
        <button className="w-14 h-14 rounded-full text-white grid place-items-center" style={{ background: color }} onClick={() => speak(s)} aria-label="Gapni eshitish"><Icon name="speaker" size={26} /></button>
      </div>
      <label className="sr-only" htmlFor="dict">Eshitgan gapingiz</label>
      <input id="dict" className="input" value={text} disabled={!!res} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && text.trim() && !res) check() }} autoComplete="off" spellCheck={false} placeholder="Eshitganingizni yozing…" />
      {res && <div className="flex flex-col gap-2"><Marks marks={res.marks} /><p className="text-sm"><strong>{res.pct}%</strong> · {s}</p></div>}
      {!res ? <button className="btn-dark self-start" disabled={!text.trim()} onClick={check}><Icon name="check" />Tekshirish</button> : <button className="btn-dark self-start" onClick={next}>Keyingisi<Icon name="arrow" /></button>}
    </div>
  )
}

// ── 🎙️ Talaffuz (Web Speech API) ──
function Speak({ lesson, color, onFinish }) {
  const items = useMemo(() => shuffle(lessonSentences(lesson)).slice(0, 4), [lesson])
  const [k, setK] = useState(0)
  const [rec, setRec] = useState(false)
  const [res, setRes] = useState(null)
  const [err, setErr] = useState('')
  const best = useRef([])
  const s = items[k]
  function listen() {
    if (!SR) return
    stopSpeaking(); setErr('')
    const r = new SR(); r.lang = 'en-US'; r.interimResults = false; r.maxAlternatives = 3
    r.onresult = (e) => {
      const alts = [...e.results[0]].map((a) => a.transcript)
      const top = alts.map((a) => ({ a, ...compareWords(a, s) })).sort((x, y) => y.pct - x.pct)[0]
      setRes(top); best.current[k] = Math.max(best.current[k] || 0, top.pct)
    }
    r.onerror = (e) => setErr(e.error === 'not-allowed' ? 'Mikrofonga ruxsat bering (brauzer manzil satridagi belgi orqali).' : 'Ovoz eshitilmadi. Yana urinib ko‘ring.')
    r.onend = () => setRec(false)
    setRec(true); r.start()
  }
  function next() {
    const n = k + 1
    if (n >= items.length) { const avg = Math.round(best.current.reduce((a, b) => a + (b || 0), 0) / items.length); onFinish(avg, `O‘rtacha talaffuz aniqligi: ${avg}%`); return }
    setK(n); setRes(null); setErr('')
  }
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted">{k + 1} / {items.length} · avval tinglang, keyin mikrofonni bosib ayting (shadowing usuli)</p>
      <p className="font-display text-2xl font-bold">{s}</p>
      <div className="flex flex-wrap gap-3">
        <button className="btn-ghost h-11" onClick={() => speak(s)}><Icon name="speaker" size={18} />Namuna</button>
        <button className={`h-11 px-5 rounded-xl font-semibold text-white flex items-center gap-2 ${rec ? 'animate-pulse' : ''}`} style={{ background: rec ? '#DC2626' : color }} onClick={listen} disabled={rec}><Icon name="mic" size={18} />{rec ? 'Gapiring…' : res ? 'Qayta aytish' : 'Aytish'}</button>
      </div>
      {err && <p role="alert" className="text-sm text-red-800">{err}</p>}
      {res && <div className="flex flex-col gap-2"><Marks marks={res.marks} /><p className="text-sm">Eshitildi: “{res.a}” · <strong>{res.pct}%</strong></p></div>}
      {(res || err) && <button className="btn-dark self-start" onClick={next}>{k + 1 >= items.length ? 'Yakunlash' : 'Keyingisi'}<Icon name="arrow" /></button>}
    </div>
  )
}

// ── ⚡ Tezkor raund ──
function Blitz({ lesson, color, onFinish }) {
  const SEC = 60
  const pool = useMemo(() => shuffle(blitzPool(lesson)), [lesson])
  const [i, setI] = useState(0)
  const [left, setLeft] = useState(SEC)
  const [streak, setStreak] = useState(0)
  const [pts, setPts] = useState(0)
  const [right, setRight] = useState(0)
  const [flash, setFlash] = useState(null)
  const end = useRef(false)
  const stat = useRef({ right: 0, answered: 0, pts: 0, best: 0 })
  useEffect(() => { const t = setInterval(() => setLeft((l) => l - 1), 1000); return () => clearInterval(t) }, [])
  useEffect(() => { if (left <= 0) done() }, [left]) // eslint-disable-line
  function done() {
    if (end.current) return; end.current = true
    const st = stat.current
    onFinish(st.answered ? Math.round((st.right / st.answered) * 100) : 0, `${st.pts} ball · ${st.right}/${st.answered} to‘g‘ri · eng uzun kombo: ${st.best}`)
  }
  const q = pool[i % pool.length]
  function answer(k) {
    if (flash || end.current) return
    const ok = k === q.answer, st = stat.current
    st.answered++
    if (ok) { const s = streak + 1; const p = comboPoints(streak); st.right++; st.pts += p; st.best = Math.max(st.best, s); setStreak(s); setPts(st.pts); setRight(st.right) } else setStreak(0)
    setFlash({ k, ok })
    setTimeout(() => { setFlash(null); setI((x) => x + 1) }, ok ? 250 : 700)
  }
  const mult = Math.min(4, 1 + Math.floor(streak / 3))
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <div className={`w-16 h-16 rounded-full grid place-items-center font-display text-2xl font-bold ${left <= 10 ? 'bg-red-100 text-red-700' : 'bg-white border border-line'}`} role="timer">{left}</div>
        <div className="flex-1"><p className="font-display text-3xl font-bold">{pts} <span className="text-base text-muted font-semibold">ball</span></p><p className="text-sm text-muted">{right} to‘g‘ri</p></div>
        <div className="text-right"><p className="text-sm text-muted">Kombo</p><p className="font-display text-2xl font-bold" style={{ color: tone(color) }}>{streak > 0 ? `🔥 ${streak}` : '—'} {mult > 1 && <span className="text-base">×{mult}</span>}</p></div>
      </div>
      <p className="font-display text-xl sm:text-2xl font-bold">{q.text}</p>
      <div className="grid sm:grid-cols-2 gap-3">
        {q.options.map((o, k) => <button key={k} onClick={() => answer(k)} className={`min-h-[56px] rounded-2xl border-2 px-4 py-2 font-semibold text-left ${flash && flash.k === k ? (flash.ok ? 'border-green-600 bg-green-50' : 'border-red-500 bg-red-50 shake') : flash && !flash.ok && k === q.answer ? 'border-green-600' : 'border-line bg-white hover:border-ink'}`}>{o}</button>)}
      </div>
      <button className="btn-ghost self-start" onClick={done}>Yakunlash</button>
    </div>
  )
}
