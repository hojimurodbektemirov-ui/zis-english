import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Icon } from '../components/ui.jsx'
import { Diff } from '../components/PracticeKit.jsx'
import { speak, stopSpeaking } from '../lib/voice.js'
import { diffWords } from '../lib/practice.js'
import { isLetter, sameChar, skipToLetter, wordAt, wordKey, accuracy } from '../lib/movies.js'
import { MOVIE_SCENES, MOVIE_WORDS } from '../data/movies.js'
import { mistakes, wordMistake, herePath } from '../lib/mistakes.js'

// Movie Dictation: multfilmdan bitta gapni eshitib, harfma-harf yozish, keyin aytib ko'rish
const DONE = 'zis-movies-done', MISS = 'zis-movies-miss', SOUND = 'zis-movies-sound'
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch (e) { return d } }
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} }
const thumb = (v) => `https://i.ytimg.com/vi/${v}/mqdefault.jpg`

let ytApi
function loadYT() {
  if (!ytApi) ytApi = new Promise((ok) => {
    if (window.YT && window.YT.Player) return ok(window.YT)
    const prev = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => { if (prev) prev(); ok(window.YT) }
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(s)
  })
  return ytApi
}

// yozish tovushi — fayl yuklamasdan, WebAudio bilan
let ac
const SOUNDS = { mech: ['square', 1800, 600, 0.04], type: ['sawtooth', 900, 120, 0.07], drop: ['sine', 1200, 300, 0.12] }
function click(kind, bad) {
  const P = SOUNDS[kind]; if (!P) return
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)()
    const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain()
    o.connect(g); g.connect(ac.destination)
    o.type = bad ? 'square' : P[0]; o.frequency.setValueAtTime(bad ? 140 : P[1], t)
    if (!bad) o.frequency.exponentialRampToValueAtTime(P[2], t + P[3])
    g.gain.setValueAtTime(bad ? 0.12 : 0.08, t); g.gain.exponentialRampToValueAtTime(0.0001, t + (bad ? 0.15 : P[3]))
    o.start(t); o.stop(t + 0.3)
  } catch (e) {}
}

export default function Movies() {
  const { id } = useParams()
  if (id) {
    const i = MOVIE_SCENES.findIndex((s) => s.id === id)
    return i < 0 ? <Navigate to="/practice/movies" replace /> : <Scene key={id} sc={MOVIE_SCENES[i]} next={MOVIE_SCENES[(i + 1) % MOVIE_SCENES.length]} />
  }
  const done = new Set(read(DONE, []))
  const miss = read(MISS, []).filter((w) => MOVIE_WORDS[w])
  return (
    <div className="flex flex-col gap-8">
      <Link to="/practice" className="btn-ghost h-10 self-start"><Icon name="back" />Barcha bo‘limlar</Link>
      <div>
        <h1 className="font-display text-4xl font-bold">Movie Dictation</h1>
        <p className="text-muted text-lg mt-2">Multfilmdan bitta gapni eshiting va harfma-harf yozing. Keyin o‘zingiz aytib ko‘ring.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MOVIE_SCENES.map((s) => (
          <Link key={s.id} to={'/practice/movies/' + s.id} className="card overflow-hidden hover:border-ink transition flex flex-col">
            <img src={thumb(s.v)} alt="" loading="lazy" className="w-full aspect-video object-cover" />
            <span className="p-4 flex items-center gap-2">
              <span className="chip bg-paper">{s.level}</span>
              <b className="flex-1">{s.film}</b>
              <span className="text-sm text-muted">{done.has(s.id) ? '✓ bajarildi' : s.t.split(' ').length + ' ta so‘z'}</span>
            </span>
          </Link>
        ))}
      </div>
      {miss.length > 0 && (
        <section className="card p-6 flex flex-col gap-3" aria-label="Qiyin so‘zlar">
          <h2 className="text-xl font-bold">Qiyin so‘zlaringiz</h2>
          <ul className="flex flex-wrap gap-2">
            {miss.slice(0, 20).map((w) => <li key={w}><button className="chip bg-paper" onClick={() => speak(w)}><b>{w}</b> — {MOVIE_WORDS[w]}</button></li>)}
          </ul>
        </section>
      )}
      <p className="text-sm text-muted">Videolar rasmiy YouTube kanallaridan YouTube pleyeri orqali ko‘rsatiladi, saytda saqlanmaydi.</p>
    </div>
  )
}

function Scene({ sc, next }) {
  const wrap = useRef(null), input = useRef(null), player = useRef(null), timer = useRef(0), missed = useRef(new Set())
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')
  const [st, setSt] = useState(() => ({ pos: skipToLetter(sc.t, 0), errs: 0, hints: [] }))
  const [bad, setBad] = useState(-1)
  const [rate, setRate] = useState(1)
  const [sound, setSound] = useState(() => read(SOUND, 'mech'))
  const [tip, setTip] = useState(null)
  const [sh, setSh] = useState(null)
  const done = st.pos >= sc.t.length
  const acc = accuracy(sc.t, st.errs, st.hints.length)

  useEffect(() => {
    let p, alive = true
    const el = document.createElement('div'); wrap.current.appendChild(el) // YouTube bu elementni iframe bilan almashtiradi
    loadYT().then((YT) => {
      if (!alive) return
      p = player.current = new YT.Player(el, {
        videoId: sc.v, playerVars: { controls: 0, disablekb: 1, rel: 0, playsinline: 1, start: Math.floor(sc.s) },
        events: { onReady: () => setReady(true), onError: () => setError('Video ochilmadi. Internetni tekshirib, sahifani yangilang.') },
      })
    })
    return () => { alive = false; clearInterval(timer.current); stopSpeaking(); try { p && p.destroy() } catch (e) {} }
  }, [sc])

  useEffect(() => {
    if (!done) return
    if (acc >= 80) write(DONE, [...new Set([...read(DONE, []), sc.id])])
    mistakes.add([...missed.current].map((w) => wordMistake(w, herePath())))
    write(MISS, [...new Set([...[...missed.current].filter(Boolean), ...read(MISS, [])])].slice(0, 40))
  }, [done]) // eslint-disable-line

  function focus() { if (input.current) input.current.focus({ preventScroll: true }) }
  function play() {
    const p = player.current
    if (!ready || !p) return
    clearInterval(timer.current)
    p.setPlaybackRate(rate); p.seekTo(sc.s, true); p.playVideo()
    timer.current = setInterval(() => { if (p.getCurrentTime() >= sc.e) { p.pauseVideo(); clearInterval(timer.current) } }, 80)
    focus()
  }
  function onInput(e) {
    const v = e.target.value; e.target.value = ''
    let { pos, errs } = st, miss = false
    for (const ch of v) {
      if (ch === ' ' || pos >= sc.t.length) continue
      if (sameChar(sc.t[pos], ch)) pos = skipToLetter(sc.t, pos + 1)
      else { errs++; missed.current.add(wordAt(sc.t, pos)); miss = true; break }
    }
    setSt({ ...st, pos, errs }); click(sound, miss)
    if (miss) { setBad(pos); setTimeout(() => setBad(-1), 300) }
  }
  function hint(all) {
    let { pos } = st; const hints = [...st.hints]
    do { if (pos >= sc.t.length) break; missed.current.add(wordAt(sc.t, pos)); hints.push(pos); pos = skipToLetter(sc.t, pos + 1) } while (all)
    setSt({ ...st, pos, hints }); focus()
  }
  function shadow() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) return setSh({ msg: 'Ovozni tanish Chrome yoki Edge brauzerida ishlaydi.' })
    const r = new SR(); r.lang = 'en-US'; r.maxAlternatives = 3
    setSh({ msg: '🎤 Gapiring…' })
    r.onresult = (ev) => {
      const alts = [...ev.results[0]].map((a) => diffWords(sc.t, a.transcript))
      setSh({ d: alts.reduce((b, x) => (x.score > b.score ? x : b)) })
    }
    r.onerror = (ev) => setSh({ msg: ev.error === 'not-allowed' ? 'Mikrofonga ruxsat bering.' : 'Eshitilmadi, qayta urinib ko‘ring.' })
    r.start()
  }
  function showWord(w) { const k = wordKey(w); setTip(k); speak(k) }

  let off = 0
  return (
    <div className="flex flex-col gap-5 max-w-3xl">
      <Link to="/practice/movies" className="btn-ghost h-10 self-start"><Icon name="back" />Barcha sahnalar</Link>
      <h1 className="font-display text-3xl font-bold">{sc.film} <span className="chip bg-paper align-middle">{sc.level}</span></h1>
      <div ref={wrap} className="mv-video" />
      {error && <p className="text-red-700 font-semibold">{error}</p>}
      <div className="flex flex-wrap gap-2 items-center">
        <button className="btn-indigo" onClick={play} disabled={!ready}><Icon name="speaker" />{ready ? 'Eshitish' : 'Yuklanmoqda…'}</button>
        <button className="btn-ghost" onClick={() => hint(false)} disabled={done}>Yordam</button>
        <button className="btn-ghost" onClick={() => hint(true)} disabled={done}>Javobni ko‘rish</button>
        <span className="flex gap-1 ml-auto" role="group" aria-label="Tezlik">
          {[0.5, 0.75, 1].map((r) => <button key={r} className={`btn-ghost h-10 px-3 ${rate === r ? 'border-ink' : ''}`} aria-pressed={rate === r} onClick={() => { setRate(r); focus() }}>{r}×</button>)}
        </span>
      </div>
      <div className={`card p-4 mv-line ${done ? 'is-done' : ''}`} onClick={done ? undefined : focus}>
        {sc.t.split(' ').map((w, wi) => {
          const start = off; off += w.length + 1
          const letters = [...w].map((c, k) => {
            const i = start + k
            const cls = !isLetter(c) ? (i < st.pos ? 'ok' : 'p') : i < st.pos ? (st.hints.includes(i) ? 'hint' : 'ok') : i === st.pos ? (bad === i ? 'bad' : 'cur') : ''
            return <span key={k} className={'mv-c ' + cls}>{c}</span>
          })
          return done ? <button key={wi} className="mv-word" onClick={() => showWord(w)}>{letters}</button> : <span key={wi} className="mv-word">{letters}</span>
        })}
      </div>
      <input ref={input} className="sr-only" aria-label="Eshitgan gapingizni yozing" autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false}
        onInput={onInput} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); play() } }} />
      {!done && <p className="text-muted">▶ Eshitish tugmasini bosing, keyin yozing. Probel va tinish belgilari o‘zi qo‘yiladi. Enter — qayta eshitish.</p>}
      {done && (
        <div className="flex flex-col gap-4">
          {tip && <p className="card p-3"><b>{tip}</b> — {MOVIE_WORDS[tip] || 'lug‘atda yo‘q'}</p>}
          <div className="flex flex-wrap gap-3">
            <div className="card px-5 py-3"><b className="text-2xl block">{acc}%</b>aniqlik</div>
            <div className="card px-5 py-3"><b className="text-2xl block">{st.errs}</b>xato</div>
            <div className="card px-5 py-3"><b className="text-2xl block">{Math.min(st.hints.length, sc.t.length)}</b>yordam</div>
          </div>
          <p className="text-muted">Har bir so‘zni bosing — tarjimasi va talaffuzi chiqadi.</p>
          <div className="flex flex-wrap gap-2">
            <button className="btn-ghost" onClick={shadow}><Icon name="mic" />Aytib ko‘rish</button>
            <Link className="btn-lime" to={'/practice/movies/' + next.id}>Keyingi gap<Icon name="arrow" /></Link>
          </div>
          {sh && (sh.d ? <Diff r={sh.d} /> : <p className="text-muted">{sh.msg}</p>)}
        </div>
      )}
      <label className="flex items-center gap-2 text-sm text-muted">Yozish tovushi
        <select className="input h-10 w-auto" value={sound} onChange={(e) => { setSound(e.target.value); write(SOUND, e.target.value) }}>
          <option value="mech">Klaviatura</option><option value="type">Yozuv mashinkasi</option><option value="drop">Tomchi</option><option value="off">O‘chiq</option>
        </select>
      </label>
    </div>
  )
}
