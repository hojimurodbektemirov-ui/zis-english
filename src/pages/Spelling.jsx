import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Icon, speak, tone, tint } from '../components/ui.jsx'
import ParticleGlyph from '../components/ParticleGlyph.jsx'
import { Confetti } from '../components/Celebrate.jsx'
import { SpellingPlayer } from '../components/Spelling.jsx'
import { useApp } from '../App.jsx'
import { EARNS_XP } from '../lib/engine.js'
import { QWERTY, ABC_ROWS, STEPS, checkTest, wordScore, stars } from '../lib/spelling.js'
import { SPELL_LISTS, SPELL_MODES } from '../data/practice/spelling.js'

// Spelling — 1–4-sinflar uchun alohida bo'lim. Mashq: har so'z 3 qadamda (ko'rib bos → ko'chir → xotiradan), keyin test
const COLOR = '#1D4ED8', SOFT = '#E8F0FE'
const vars = { '--sp': tone(COLOR), '--sp-soft': tint(SOFT) }
const BEST = 'zis-spell-best'
const readBest = () => { try { return JSON.parse(localStorage.getItem(BEST) || '{}') } catch (e) { return {} } }
const STEP_NAMES = ['Ko‘rib bos', 'Ko‘chir', 'Xotiradan yoz']
const KINDS = { train: '✍️ Mashq', test: '📝 Test', ...Object.fromEntries(SPELL_MODES.map((m) => [m.id, `${m.emoji} ${m.title}`])) }

export default function Spelling() {
  const { id, mode } = useParams()
  if (!id) return <Lists />
  const list = SPELL_LISTS.find((l) => l.id === id)
  if (!list) return <Navigate to="/spelling" replace />
  if (!mode) return <ListHome list={list} />
  if (!KINDS[mode]) return <Navigate to={'/spelling/' + id} replace />
  return <Run key={id + mode} list={list} mode={mode} />
}

function Lists() {
  const best = readBest()
  return (
    <div className="flex flex-col gap-6">
      <div className="gr-hero">
        <ParticleGlyph glyph="Ab" />
        <div>
          <h1>Spelling</h1>
          <p>So‘zlarni harfma-harf yozishni o‘rganamiz. Ro‘yxatni tanlang: avval mashq (har so‘z 3 marta), keyin test.</p>
        </div>
      </div>
      <ol className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(min(280px,100%),1fr))]">
        {SPELL_LISTS.map((l) => (
          <li key={l.id}>
            <Link to={'/spelling/' + l.id} className="card p-5 h-full flex flex-col gap-2 hover:border-ink transition">
              <span className="flex items-center gap-3">
                <span className="w-14 h-14 rounded-2xl grid place-items-center text-3xl shrink-0" style={{ background: tint(SOFT) }}>{l.emoji}</span>
                <span className="flex-1 min-w-0"><strong className="block text-xl font-kid">{l.title}</strong><small className="text-muted">{l.words.length} so‘z</small></span>
                {best[l.id + '-test'] != null && <span className="chip bg-green-50 text-green-800 shrink-0">Test {best[l.id + '-test']}%</span>}
              </span>
              <span lang="en" className="text-[15px] text-muted">{l.words.map((w) => w.w).join(', ')}</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  )
}

function ListHome({ list }) {
  const best = readBest()
  return (
    <div className="flex flex-col gap-5" style={vars}>
      <Link to="/spelling" className="btn-ghost h-10 self-start"><Icon name="back" />Barcha ro‘yxatlar</Link>
      <div className="rounded-[28px] p-6 sm:p-7" style={{ background: tint(SOFT) }}>
        <p className="eyebrow">Spelling · {list.words.length} so‘z</p>
        <h1 className="text-4xl font-bold font-kid">{list.emoji} {list.title}</h1>
        <p className="mt-1 text-ink/75">Mana mashq qilinadigan so‘zlar. Diqqat bilan o‘qing — so‘zni bossangiz, eshitasiz.</p>
      </div>
      <ul className="sp-words" lang="en">
        {list.words.map((w) => (
          <li key={w.w}><button type="button" onClick={() => speak(w.w)}><span aria-hidden="true">{w.e}</span><b>{w.w}</b><small lang="uz">{w.uz}</small></button></li>
        ))}
      </ul>
      <div className="grid gap-3 sm:grid-cols-2">
        <Link to={`/spelling/${list.id}/train`} className="kid-btn sp-big is-main"><span>✍️ Mashq</span><small>Har so‘z 3 marta: ko‘rib bos → ko‘chir → xotiradan{best[list.id + '-train'] != null ? ` · ${best[list.id + '-train']}%` : ''}</small></Link>
        <Link to={`/spelling/${list.id}/test`} className="kid-btn sp-big"><span>📝 Test</span><small>So‘zni eshiting va yozing{best[list.id + '-test'] != null ? ` · eng yaxshi: ${best[list.id + '-test']}%` : ''}</small></Link>
      </div>
      <h2 className="text-xl font-bold mt-2">🎮 O‘yinlar</h2>
      <div className="grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(min(240px,100%),1fr))]">
        {SPELL_MODES.map((m) => (
          <Link key={m.id} to={`/spelling/${list.id}/${m.id}`} className="card p-4 flex items-center gap-3 hover:border-ink transition">
            <span className="w-12 h-12 rounded-xl grid place-items-center text-2xl shrink-0" style={{ background: tint(SOFT) }}>{m.emoji}</span>
            <span className="flex-1 min-w-0"><b className="block">{m.title}</b><small className="text-muted">{m.how}</small></span>
            {best[list.id + '-' + m.id] != null && <span className="chip bg-green-50 text-green-800 shrink-0">{best[list.id + '-' + m.id]}%</span>}
          </Link>
        ))}
      </div>
    </div>
  )
}

function Run({ list, mode }) {
  const { user, award } = useApp()
  const [res, setRes] = useState(null)
  useEffect(() => { window.scrollTo(0, 0) }, [])
  async function done(score, max) {
    const pct = Math.round((score / max) * 100)
    const b = readBest(), k = list.id + '-' + mode
    if (!(b[k] >= pct)) { b[k] = pct; try { localStorage.setItem(BEST, JSON.stringify(b)) } catch (e) {} }
    setRes({ pct })
    if (user && EARNS_XP(user.role) && pct > 0) award({ activity: 'lesson', accuracy: pct / 100, ref: `spelling-${k}`, topic: 'Vocabulary' }).catch(() => {})
  }
  const game = SPELL_MODES.find((m) => m.id === mode)
  return (
    <div className="flex flex-col gap-4" style={vars}>
      <div className="flex flex-wrap items-center gap-2">
        <Link to={'/spelling/' + list.id} className="btn-ghost h-10"><Icon name="back" />{list.emoji} {list.title}</Link>
        <span className="font-kid font-bold text-xl">{KINDS[mode]}</span>
      </div>
      {res && (
        <div role="status" className="card p-4 flex flex-wrap items-center gap-3">
          <strong className="font-display text-2xl">{res.pct}%</strong>
          <span className="flex-1 min-w-[180px] text-[15px]">Qanday davom etamiz?{!user && ' XP uchun hisobga kiring.'}</span>
          {mode !== 'test' && <Link to={`/spelling/${list.id}/test`} className="btn-dark h-11">📝 Shu so‘zlardan test</Link>}
          <Link to={'/spelling/' + list.id} className="btn-ghost h-11">Ro‘yxatga qaytish</Link>
        </div>
      )}
      {mode === 'train' ? <Trainer list={list} onDone={done} /> : mode === 'test' ? <TestRun list={list} onDone={done} />
        : <SpellingPlayer x={{ mode, how: game.how, words: list.words }} color={COLOR} soft={SOFT} onDone={done} />}
    </div>
  )
}

// Ekrandagi klaviatura (keng ekranda QWERTY, telefonda alifbo). hint — yonadigan tugma, bad — xato bosilgan tugma
function Keys({ onKey, hint, bad, extra }) {
  const rows = (r) => r.map((row) => (
    <div key={row} className="sp-kb-row">
      {[...row].map((c) => <button key={c} type="button" lang="en" className={`sp-key ${hint === c ? 'is-hint' : ''} ${bad?.c === c ? 'is-wrong' : ''}`} onClick={() => onKey(c)} aria-label={`Harf ${c}`}><span key={bad?.c === c ? bad.at : 0} className={bad?.c === c ? 'shake' : ''}>{c}</span></button>)}
    </div>
  ))
  return (
    <div className="sp-kb" role="group" aria-label="Klaviatura">
      <div className="sp-kb-q">{rows(QWERTY)}</div>
      <div className="sp-kb-a">{rows(ABC_ROWS)}</div>
      {extra && <div className="sp-kb-row">{extra}</div>}
    </div>
  )
}

// Jismoniy klaviatura: harf, Backspace, Enter
function useKeyboard(fn) {
  const ref = useRef(fn); ref.current = fn
  useEffect(() => {
    const on = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || /input|textarea|select/i.test(e.target.tagName)) return
      const k = /^[a-z]$/i.test(e.key) ? e.key.toLowerCase() : e.key
      if (/^[a-z]$/.test(k) || k === 'Backspace' || k === 'Enter') { e.preventDefault(); ref.current(k) }
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [])
}

function Trainer({ list, onDone }) {
  const words = list.words
  const [s, setS] = useState({ i: 0, step: 1, pos: 0, miss: 0, done: [] })
  const [bad, setBad] = useState(null)
  const st = useRef(s); st.current = s
  const busy = useRef(false)
  const w = words[s.i]?.w

  useEffect(() => { if (w) speak(w) }, [s.i, s.step])

  function press(c) {
    const cur = st.current
    if (busy.current || cur.done.length === words.length || c.length > 1) return
    if (c !== w[cur.pos]) { setS((st.current = { ...cur, miss: cur.miss + 1 })); setBad({ c, at: Date.now() }); return }
    speak(c); setBad(null)
    const pos = cur.pos + 1
    setS((st.current = { ...cur, pos }))
    if (pos < w.length) return
    busy.current = true
    setTimeout(() => {
      busy.current = false
      const now = st.current
      if (now.step < STEPS) return setS({ ...now, step: now.step + 1, pos: 0 })
      const doneList = [...now.done, now.miss]
      if (now.i + 1 < words.length) return setS({ i: now.i + 1, step: 1, pos: 0, miss: 0, done: doneList })
      setS({ ...now, done: doneList })
      onDone(doneList.reduce((a, m) => a + wordScore(m), 0), words.length)
    }, cur.step < STEPS ? 700 : 1100)
  }
  useKeyboard(press)

  if (s.done.length === words.length) return <Finish words={words} miss={s.done} />
  const full = s.pos === w.length
  return (
    <div className="sp sp-card">
      <ol className="sp-dots" aria-label={`So‘z ${s.i + 1} / ${words.length}`}>
        {words.map((x, k) => <li key={k} className={k < s.i ? (s.done[k] ? 'is-ok' : 'is-star') : k === s.i ? 'is-now' : ''}>{k < s.i ? (s.done[k] ? '✓' : '⭐') : ''}</li>)}
      </ol>
      <ol className="sp-steps">{STEP_NAMES.map((n, k) => <li key={n} className={k + 1 === s.step ? 'is-now' : k + 1 < s.step ? 'is-done' : ''}><b>{k + 1}</b>{n}</li>)}</ol>
      <div className="sp-pic">
        <span className="sp-emoji" aria-hidden="true">{words[s.i].e}</span>
        <button type="button" className="sp-say kid-btn" onClick={() => speak(w)} aria-label="So‘zni eshitish"><Icon name="speaker" size={30} /></button>
      </div>
      <div className="sp-look">{s.step < STEPS || full ? <strong lang="en">{w}</strong> : <span>🙈 Endi xotiradan yoz!</span>}</div>
      <div className={`sp-slots ${full ? 'is-done' : ''}`} style={{ '--n': w.length }} lang="en">
        {[...w].map((ch, k) => <span key={k} className={`sp-slot ${k < s.pos ? 'is-full pop' : ''} ${k === s.pos ? 'is-now' : ''}`}>{k < s.pos ? ch : ''}</span>)}
      </div>
      <p className="sp-msg" role="status">{full ? <b className="pop">{s.step < STEPS ? 'Zo‘r! Yana bir marta 👍' : 'Barakalla! ⭐'}</b> : bad ? <span key={bad.at} className="shake">Yana urinib ko‘r 🙂</span> : '\u00a0'}</p>
      <Keys onKey={press} hint={s.step === 1 && !full ? w[s.pos] : null} bad={bad} />
      {s.step > 1 && !full && <button type="button" className="btn-ghost h-11" onClick={() => setS({ ...s, step: s.step - 1, pos: 0 })}><Icon name="back" size={18} />Yordam: bir qadam orqaga</button>}
    </div>
  )
}

function TestRun({ list, onDone }) {
  const words = list.words
  const [ans, setAns] = useState([])
  const [cur, setCur] = useState('')
  const st = useRef({ ans, cur }); st.current = { ans, cur }
  const i = ans.length
  const w = words[i]?.w
  useEffect(() => { if (w) speak(w) }, [i])
  function press(k) {
    const s = st.current
    if (s.ans.length === words.length) return
    if (k === 'Backspace') return setCur((st.current.cur = s.cur.slice(0, -1)))
    if (k === 'Enter') {
      if (!s.cur) return
      const all = [...s.ans, s.cur]; st.current = { ans: all, cur: '' }; setAns(all); setCur('')
      if (all.length === words.length) onDone(checkTest(all, words.map((x) => x.w)).n, words.length)
      return
    }
    if (s.cur.length < 16) setCur((st.current.cur = s.cur + k))
  }
  useKeyboard(press)

  if (i === words.length) {
    const { ok } = checkTest(ans, words.map((x) => x.w))
    return <Finish words={words} miss={ok.map((g) => (g ? 0 : 3))} answers={ans} />
  }
  return (
    <div className="sp sp-card">
      <ol className="sp-dots" aria-label={`So‘z ${i + 1} / ${words.length}`}>{words.map((x, k) => <li key={k} className={k < i ? 'is-ok' : k === i ? 'is-now' : ''}>{k < i ? '•' : ''}</li>)}</ol>
      <div className="sp-pic">
        <span className="sp-emoji" aria-hidden="true">{words[i].e}</span>
        <button type="button" className="sp-say kid-btn" onClick={() => speak(w)} aria-label="So‘zni yana eshitish"><Icon name="speaker" size={30} /></button>
      </div>
      <p className="sp-how">Tinglang va yozing. Tayyor bo‘lsa — ✓ tugmasi.</p>
      <div className="sp-typed" lang="en" aria-live="polite">{cur || '\u00a0'}<i aria-hidden="true" /></div>
      <Keys onKey={press} extra={<>
        <button type="button" className="sp-key is-wide" onClick={() => press('Backspace')} aria-label="O‘chirish">⌫</button>
        <button type="button" className="sp-key is-wide is-go" onClick={() => press('Enter')} disabled={!cur} aria-label="Tayyor">✓</button>
      </>} />
    </div>
  )
}

function Finish({ words, miss, answers }) {
  const score = miss.reduce((a, m) => a + wordScore(m), 0)
  const n = stars(Math.round((score / words.length) * 100))
  const clean = miss.filter((m) => m === 0).length
  return (
    <div className="sp sp-card sp-result">
      <Confetti burst={1} />
      <div className="sp-stars" aria-label={`${n} yulduz`}>{[1, 2, 3].map((k) => <span key={k} className={k <= n ? 'pop' : 'is-off'} style={{ animationDelay: k * 180 + 'ms' }}>⭐</span>)}</div>
      <h2 className="font-kid text-3xl font-bold">{n === 3 ? 'Ajoyib natija!' : n === 2 ? 'Juda yaxshi!' : 'Yaxshi harakat!'}</h2>
      <p className="text-lg">{words.length} ta so‘zdan <b>{clean}</b> tasi {answers ? 'to‘g‘ri yozildi' : 'xatosiz yozildi'}.</p>
      <ul className="sp-review" lang="en">
        {words.map((w, k) => (
          <li key={w.w} className={miss[k] ? 'is-ok' : 'is-star'}>
            <button type="button" onClick={() => speak(w.w)}><span aria-hidden="true">{w.e}</span>{w.w}</button>
            <small>{answers ? (miss[k] ? <s>{answers[k]}</s> : '✓') : miss[k] ? `${miss[k]} xato` : '⭐'}</small>
          </li>
        ))}
      </ul>
    </div>
  )
}
