import { useEffect, useMemo, useRef, useState } from 'react'
import { Icon, speak, tone, tint } from './ui.jsx'
import { Confetti } from './Celebrate.jsx'
import { scramble, letterTiles, blankIndex, blankOptions, wordScore, stars, safeImg } from '../lib/spelling.js'
import { mistakes, wordMistake, herePath } from '../lib/mistakes.js'

// Spelling o'yini (1–4-sinflar): so'zni harfma-harf terish. x: { mode, how, words: [{ w, uz, e }] }
const SOUND = 'zis-spell-sound'
// So'z rasmi: ustoz ro'yxatlarida Wikimedia surati bo'lishi mumkin, aks holda emoji
export function Pic({ item, className = 'sp-emoji' }) {
  const src = safeImg(item.img)
  return src ? <img src={src} alt="" loading="lazy" className={`sp-img ${className}`} referrerPolicy="no-referrer" /> : <span className={className} aria-hidden="true">{item.e}</span>
}

const PRAISE = ['Barakalla!', 'Zo‘r!', 'Ajoyib!', 'Qoyil!', 'Super!']

export function SpellingPlayer({ x, color, soft, onDone }) {
  const [i, setI] = useState(0)
  const [miss, setMiss] = useState([])
  const [round, setRound] = useState(0)
  const [sound, setSound] = useState(() => { try { return localStorage.getItem(SOUND) !== 'off' } catch (e) { return true } })
  const toggleSound = () => { setSound(!sound); try { localStorage.setItem(SOUND, sound ? 'off' : 'on') } catch (e) {} }
  const vars = { '--sp': tone(color), '--sp-soft': tint(soft) }
  const end = miss.length === x.words.length

  function next(m) {
    if (m > 0) mistakes.add([wordMistake(x.words[i].w, herePath())])
    const all = [...miss, m]
    setMiss(all)
    if (all.length < x.words.length) setI(i + 1)
    else onDone(all.reduce((s, k) => s + wordScore(k), 0), x.words.length, { mistakes: all })
  }
  function again() { setI(0); setMiss([]); setRound(round + 1) }

  if (end) return <Result x={x} miss={miss} vars={vars} again={again} />
  return (
    <div className="sp" style={vars}>
      <div className="sp-top">
        <ol className="sp-dots" aria-label={`So‘z ${i + 1} / ${x.words.length}`}>
          {x.words.map((w, k) => <li key={k} className={k < i ? (miss[k] ? 'is-ok' : 'is-star') : k === i ? 'is-now' : ''}>{k < i ? (miss[k] ? '✓' : '⭐') : ''}</li>)}
        </ol>
        <button type="button" className="sp-mute" onClick={toggleSound} aria-pressed={sound} title="Harflarni ovoz bilan aytish">
          <Icon name="speaker" size={18} />{sound ? 'Harf ovozi' : 'Ovozsiz'}
        </button>
      </div>
      <p className="sp-how">{x.how}</p>
      <Word key={round + '-' + i} item={x.words[i]} mode={x.mode} sound={sound} onNext={next} />
    </div>
  )
}

function Word({ item, mode, sound, onNext }) {
  const w = item.w
  const blank = useMemo(() => (mode === 'missing' ? blankIndex(w) : -1), [w, mode])
  const tiles = useMemo(() => {
    const chars = mode === 'missing' ? blankOptions(w[blank]) : mode === 'scramble' ? scramble(w) : letterTiles(w, Math.max(8, new Set(w).size + 4))
    return chars.map((ch, id) => ({ ch, id }))
  }, [w, mode, blank])
  const [pos, setPos] = useState(0)
  const [used, setUsed] = useState([])
  const [mistakes, setMistakes] = useState(0)
  const [tries, setTries] = useState(0)
  const [wrong, setWrong] = useState(null)
  const [done, setDone] = useState(false)
  const [show, setShow] = useState(mode === 'look')
  const st = useRef({}); st.current = { pos, used, done, show, tries, mistakes }

  // Har so'z boshida so'z ovoz bilan aytiladi; "Ko'r" rejimida 4 soniyadan keyin yashiriladi
  useEffect(() => { speak(w) }, [w])
  useEffect(() => { if (!show) return; const t = setTimeout(() => setShow(false), 4000); return () => clearTimeout(t) }, [show])
  useEffect(() => { if (!done) return; speak(w); const t = setTimeout(() => onNext(st.current.mistakes), 1500); return () => clearTimeout(t) }, [done])

  const target = mode === 'missing' ? w[blank] : w[pos]
  const hint = tries >= 2 ? tiles.find((t) => t.ch === target && !used.includes(t.id))?.id : null

  function press(t) {
    const s = st.current
    if (s.done || s.show) return
    // st.current darhol yangilanadi: tez ketma-ket bosilgan harflar eski holatni ko'rmasin
    if (t.ch === (mode === 'missing' ? w[blank] : w[s.pos])) {
      if (sound) speak(t.ch)
      s.tries = 0; setTries(0); setWrong(null)
      if (mode === 'scramble') setUsed((s.used = [...s.used, t.id]))
      if (mode === 'missing' || s.pos + 1 === w.length) { s.done = true; setPos(w.length); setDone(true) } else setPos(++s.pos)
    } else {
      setMistakes(++s.mistakes); setTries(++s.tries); setWrong({ id: t.id, at: Date.now() })
    }
  }
  function peek() { setMistakes(st.current.mistakes + 1); setShow(true) }

  // Jismoniy klaviatura: harf bosilsa — mos plitka (bo'lmasa xato)
  const pressRef = useRef(press); pressRef.current = press
  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || !/^[a-z]$/i.test(e.key) || /input|textarea|select/i.test(e.target.tagName)) return
      const ch = e.key.toLowerCase()
      const t = tiles.find((q) => q.ch === ch && !st.current.used.includes(q.id))
      e.preventDefault(); pressRef.current(t || { ch, id: 'key' })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [tiles])

  const shown = (k) => done || (mode === 'missing' ? k !== blank : k < pos)
  return (
    <div className="sp-card">
      <div className="sp-pic">
        <Pic item={item} />
        <button type="button" className="sp-say kid-btn" onClick={() => speak(w)} aria-label="So‘zni eshitish"><Icon name="speaker" size={30} /></button>
        <span className="sp-uz" lang="uz">{item.uz}</span>
      </div>

      {mode === 'look' && (
        <div className="sp-look" aria-live="polite">
          {show ? <strong lang="en" className="pop">{w}</strong> : <span>🙈 Endi o‘zing yoz!</span>}
          {!show && !done && <button type="button" className="btn-ghost h-11" onClick={peek}><Icon name="eye" size={18} />Yana ko‘rish</button>}
        </div>
      )}

      <div className={`sp-slots ${done ? 'is-done' : ''}`} style={{ '--n': w.length }} lang="en" aria-label={done ? w : `${w.length} harfli so‘z`}>
        {[...w].map((ch, k) => (
          <span key={k} className={`sp-slot ${shown(k) ? 'is-full pop' : ''} ${!done && (mode === 'missing' ? k === blank : k === pos) ? 'is-now' : ''}`} style={done ? { animationDelay: k * 60 + 'ms' } : undefined}>
            {shown(k) ? ch : ''}
          </span>
        ))}
      </div>

      <p className="sp-msg" role="status">
        {done ? <b className="pop">{PRAISE[(w.length + mistakes) % PRAISE.length]} {mistakes === 0 ? '⭐' : '✓'}</b>
          : wrong ? <span key={wrong.at} className="shake">{hint != null ? 'Yonib turgan harfni bos 🙂' : 'Yana urinib ko‘r 🙂'}</span> : '\u00a0'}
      </p>

      <div className="sp-tiles" role="group" aria-label="Harflar">
        {tiles.map((t) => {
          const gone = used.includes(t.id)
          return (
            <button key={t.id} type="button" lang="en" disabled={gone || done || show}
              className={`sp-tile kid-btn ${gone ? 'is-used' : ''} ${wrong?.id === t.id ? 'is-wrong' : ''} ${hint === t.id ? 'is-hint' : ''}`}
              onClick={() => press(t)} aria-label={`Harf ${t.ch}`}>
              <span key={wrong?.id === t.id ? wrong.at : 0} className={wrong?.id === t.id ? 'shake' : ''}>{t.ch}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function Result({ x, miss, vars, again }) {
  const score = miss.reduce((s, k) => s + wordScore(k), 0)
  const pct = Math.round((score / x.words.length) * 100)
  const n = stars(pct)
  const clean = miss.filter((k) => k === 0).length
  return (
    <div className="sp sp-card sp-result" style={vars}>
      <Confetti burst={1} />
      <div className="sp-stars" aria-label={`${n} yulduz`}>{[1, 2, 3].map((k) => <span key={k} className={k <= n ? 'pop' : 'is-off'} style={{ animationDelay: k * 180 + 'ms' }}>⭐</span>)}</div>
      <h2 className="font-kid text-3xl font-bold">{n === 3 ? 'Ajoyib natija!' : n === 2 ? 'Juda yaxshi!' : 'Yaxshi harakat!'}</h2>
      <p className="text-lg">{x.words.length} ta so‘zdan <b>{clean}</b> tasini birinchi urinishda xatosiz yozding.</p>
      <ul className="sp-review" lang="en">
        {x.words.map((w, k) => (
          <li key={w.w} className={miss[k] ? 'is-ok' : 'is-star'}>
            <button type="button" onClick={() => speak(w.w)} aria-label={`${w.w} — eshitish`}><Pic item={w} className="sp-mini" />{w.w}</button>
            <small>{miss[k] ? `${miss[k]} xato` : '⭐'}</small>
          </li>
        ))}
      </ul>
      <button type="button" className="kid-btn sp-again" onClick={again}>🔁 Yana bir bor</button>
    </div>
  )
}
