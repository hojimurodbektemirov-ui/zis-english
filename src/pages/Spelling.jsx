import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { Icon, speak, tone, tint } from '../components/ui.jsx'
import { Confetti } from '../components/Celebrate.jsx'
import { SpellingPlayer, Pic } from '../components/Spelling.jsx'
import { useApp } from '../App.jsx'
import { EARNS_XP, isStaff } from '../lib/engine.js'
import { api } from '../lib/api.js'
import { QWERTY, ABC_ROWS, STEPS, checkTest, wordScore, stars, safeImg, rowToList, shareUrl } from '../lib/spelling.js'
import { SPELL_LISTS, SPELL_MODES } from '../data/practice/spelling.js'

// Spelling — 1–4-sinflar uchun alohida bo'lim. Mashq: har so'z 3 qadamda (ko'rib bos → ko'chir → xotiradan), keyin test
const COLOR = '#1D4ED8', SOFT = '#E8F0FE'
const vars = { '--sp': tone(COLOR), '--sp-soft': tint(SOFT) }
const BEST = 'zis-spell-best'
const readBest = () => { try { return JSON.parse(localStorage.getItem(BEST) || '{}') } catch (e) { return {} } }
const STEP_NAMES = ['Ko‘rib bos', 'Ko‘chir', 'Xotiradan yoz']
const KINDS = { train: '✍️ Mashq', test: '📝 Test', ...Object.fromEntries(SPELL_MODES.map((m) => [m.id, `${m.emoji} ${m.title}`])) }

// Ustozlar ro'yxatlari (bazadan, hammaga ochiq). Bazadan kelgan ma'lumot o'yinga mos holga keltiriladi
let teacherCache = null
async function loadTeacherLists(force) {
  if (teacherCache && !force) return teacherCache
  const rows = await api.spellingSets().catch(() => [])
  teacherCache = rows.map(rowToList).filter((l) => l.words.length >= 2)
  listeners.forEach((f) => f(teacherCache))
  return teacherCache
}
const listeners = new Set()
function useTeacherLists() {
  const [lists, setLists] = useState(teacherCache)
  useEffect(() => { listeners.add(setLists); loadTeacherLists(); return () => { listeners.delete(setLists) } }, [])
  return lists
}
const canEdit = (user, list) => !!user && isStaff(user.role) && list.userId === user.id

export default function Spelling() {
  const { id, mode } = useParams()
  const teacher = useTeacherLists()
  if (!id) return <Lists teacher={teacher} />
  if (id === 'new') return <Editor />
  let list = SPELL_LISTS.find((l) => l.id === id)
  if (!list && id.startsWith('t-')) { if (!teacher) return <p className="text-muted p-6">Yuklanmoqda…</p>; list = teacher.find((l) => l.id === id) }
  if (!list) return <Navigate to="/spelling" replace />
  if (mode === 'edit') return <Editor list={list} />
  if (!mode) return <Lists teacher={teacher} sel={list} />
  if (!KINDS[mode]) return <Navigate to={'/spelling/' + id} replace />
  return <Run key={id + mode} list={list} mode={mode} />
}

// Ota-onalar uchun yopiq sahifa (/mashq/:id): menyu, sarlavha va boshqa bo'limlarga havola yo'q — faqat shu so'zlar.
// Ustoz ro'yxatni tahrirlasa, xuddi shu havolada yangi so'zlar chiqadi
export function SpellingShare() {
  const { id } = useParams()
  const [list, setList] = useState(undefined) // undefined — yuklanmoqda, null — topilmadi
  const [err, setErr] = useState(false)
  const [run, setRun] = useState(null) // { mode, n }
  async function load() {
    const own = SPELL_LISTS.find((l) => l.id === id)
    if (own) return setList(own)
    try {
      const l = (await api.spellingSets()).map(rowToList).find((x) => x.id === id)
      setList(l?.words.length ? l : null); setErr(false)
    } catch (e) { setErr(true) }
  }
  useEffect(() => { load() }, [id])
  // Kechagi ochiq qolgan sahifaga qaytilganda so'zlar yangilanadi (mashq o'rtasida emas)
  useEffect(() => {
    if (run) return
    const on = () => { if (document.visibilityState === 'visible') load() }
    document.addEventListener('visibilitychange', on)
    return () => document.removeEventListener('visibilitychange', on)
  }, [id, !run])
  useEffect(() => { if (!list) return; const t = document.title; document.title = `${list.title} — Spelling`; return () => { document.title = t } }, [list?.title])
  const start = (mode) => setRun((r) => ({ mode, n: (r?.n || 0) + 1 }))

  let body
  if (list && run) body = <Run key={run.n} list={list} mode={run.mode} share={{ start, exit: () => { setRun(null); load() } }} />
  else if (list) body = (
    <div className="flex flex-col gap-5">
      <div className="rounded-[28px] p-6 sm:p-7" style={{ background: tint(SOFT) }}>
        <h1 className="text-3xl sm:text-4xl font-bold font-kid">{list.emoji} {list.title}</h1>
        <p className="text-ink/75 mt-2">{list.words.length} ta so‘z.{list.author && ` Ustoz: ${list.author}.`} So‘zni bossangiz, harflab aytib beradi.</p>
      </div>
      <ul className="sp-words" lang="en">{list.words.map((w) => <SpellChip key={w.w} w={w} />)}</ul>
      <div className="grid gap-3 sm:grid-cols-2">
        {PLAYS.slice(0, 2).map((m) => (
          <button key={m.id} type="button" onClick={() => start(m.id)} className="card p-5 flex items-center gap-4 text-left hover:border-ink transition">
            <span className="w-14 h-14 rounded-xl grid place-items-center text-3xl shrink-0" style={{ background: tint(SOFT) }}>{m.emoji}</span>
            <span className="flex-1 min-w-0"><span className="block font-bold text-xl leading-snug">{m.title}</span><span className="block text-sm text-muted">{m.how}</span></span>
          </button>
        ))}
      </div>
    </div>
  )
  else if (err) body = <div className="card p-6 flex flex-col items-start gap-4"><p>So‘zlar yuklanmadi. Internetni tekshirib, qayta urinib ko‘ring.</p><button type="button" className="btn-dark h-11" onClick={load}>Qayta yuklash</button></div>
  else body = <p className="card p-6">{list === null ? 'Bu havoladagi so‘zlar topilmadi. Ustozdan yangi havola so‘rang.' : 'Yuklanmoqda…'}</p>
  return <main className="min-h-screen bg-paper" style={vars}><div className="max-w-[860px] mx-auto px-4 py-6">{body}</div></main>
}

// Ustoz uchun: yopiq sahifa havolasini nusxalash
function ShareButton({ list }) {
  const [msg, setMsg] = useState('')
  const url = shareUrl(window.location.origin, import.meta.env.BASE_URL, list.id)
  async function copy() {
    try { await navigator.clipboard.writeText(url); setMsg('✓ Nusxalandi. Ota-onalarga yuboring.') } catch (e) { setMsg(url) }
  }
  return (
    <>
      <button type="button" className="btn-dark h-10" onClick={copy}>🔗 Ota-onalar havolasi</button>
      {msg && <span role="status" className="text-sm font-semibold break-all select-all">{msg}</span>}
    </>
  )
}

// So'z chipi: bosilganda so'zni aytadi, keyin harfma-harf (har harf yonib turadi), oxirida yana so'zni
let spellToken = 0
function SpellChip({ w }) {
  const [at, setAt] = useState(-1)
  useEffect(() => () => { spellToken++ }, [])
  async function spell() {
    const my = ++spellToken
    const step = async (i, text) => { if (my !== spellToken) throw 0; setAt(i); await speak(text); await new Promise((r) => setTimeout(r, 120)) }
    try {
      await step(-2, w.w)
      for (let i = 0; i < w.w.length; i++) await step(i, w.w[i])
      await step(-2, w.w)
    } catch (e) {}
    setAt(-1)
  }
  return (
    <li>
      <button type="button" onClick={spell} className={at !== -1 ? 'is-on' : ''} aria-label={`${w.w} — harflab eshitish`}>
        <Pic item={w} className="sp-mini" />
        <b aria-hidden="true">{[...w.w].map((c, i) => <i key={i} className={at === i ? 'is-at' : ''}>{c}</i>)}</b>
        <small lang="uz">{w.uz}</small>
      </button>
    </li>
  )
}

const PLAYS = [
  { id: 'train', emoji: '✍️', title: 'Mashq', how: 'Har so‘z 3 marta: ko‘rib bos → ko‘chir → xotiradan' },
  { id: 'test', emoji: '📝', title: 'Test', how: 'So‘zni eshiting va yozing' },
  ...SPELL_MODES,
]

function Lists({ teacher, sel }) {
  const { user } = useApp()
  const nav = useNavigate()
  const best = readBest()
  const all = [...(teacher || []), ...SPELL_LISTS]
  const shown = sel ? [sel] : all
  async function del(list) {
    if (!window.confirm(`“${list.title}” ro‘yxati o‘chirilsinmi? Uni qaytarib bo‘lmaydi.`)) return
    try { await api.removeGameSet(list.rowId); await loadTeacherLists(true); nav('/spelling') } catch (e) { window.alert('O‘chirilmadi: ' + e.message) }
  }
  return (
    <div className="flex flex-col gap-6" style={vars}>
      <div className="rounded-[28px] p-7" style={{ background: tint(SOFT) }}>
        <p className="eyebrow">So‘zni harflab yozish</p>
        <h1 className="text-4xl font-bold">🐝 Spelling</h1>
        <p className="text-ink/75 mt-2 max-w-2xl">1–4-sinflar uchun {all.length} mavzu. So‘zni bossangiz, harfma-harf aytib beradi. Avval mashq, keyin test va o‘yinlar.</p>
        {user && isStaff(user.role) && <Link to="/spelling/new" className="btn-dark h-11 mt-4"><Icon name="plus" size={18} />Yangi ro‘yxat</Link>}
      </div>
      <div role="tablist" className="flex gap-1 p-1 bg-white border border-line rounded-2xl self-start flex-wrap">
        {[null, ...all].map((l) => {
          const on = l ? sel?.id === l.id : !sel
          return <button key={l?.id || 'all'} role="tab" aria-selected={on} onClick={() => nav(l ? '/spelling/' + l.id : '/spelling', { replace: true })} className={`h-10 px-4 rounded-xl font-semibold ${on ? 'bg-ink text-white' : 'text-muted hover:text-ink'}`}>{l ? `${l.emoji} ${l.title}` : 'Hammasi'}</button>
        })}
      </div>
      {shown.map((l) => (
        <section key={l.id} className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <h2 className="text-xl font-bold flex items-center gap-2"><span className="w-3 h-3 rounded-full" style={{ background: tone(COLOR) }} />{l.emoji} {l.title}</h2>
            <small className="text-muted">{l.words.length} so‘z{l.author && ` · Ustoz: ${l.author}`}</small>
            {user && isStaff(user.role) && <ShareButton list={l} />}
            {canEdit(user, l) && (
              <span className="flex gap-2 ml-auto">
                <Link to={`/spelling/${l.id}/edit`} className="btn-ghost h-10"><Icon name="pen" size={16} />Tahrirlash</Link>
                <button type="button" className="btn-ghost h-10" onClick={() => del(l)}><Icon name="x" size={16} />O‘chirish</button>
              </span>
            )}
          </div>
          <ul className="sp-words" lang="en">{l.words.map((w) => <SpellChip key={w.w} w={w} />)}</ul>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {PLAYS.map((m) => {
              const b = best[l.id + '-' + m.id]
              return (
                <Link key={m.id} to={`/spelling/${l.id}/${m.id}`} className="card p-4 flex items-center gap-3 hover:border-ink transition">
                  <span className="w-12 h-12 rounded-xl grid place-items-center text-2xl shrink-0" style={{ background: tint(SOFT) }}>{m.emoji}</span>
                  <span className="flex-1 min-w-0"><span className="block font-bold leading-snug">{m.title}</span><span className="block text-sm text-muted">{m.how}</span></span>
                  {b != null && <span className={`chip shrink-0 ${b >= 80 ? 'bg-green-50 text-green-800' : 'bg-amber-50 text-amber-800'}`}>{b}%</span>}
                </Link>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}

// share — yopiq sahifada: { start(mode), exit() }, boshqa sahifalarga havola chiqmaydi
function Run({ list, mode, share }) {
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
        {share ? <button type="button" className="btn-ghost h-10" onClick={share.exit}><Icon name="back" />{list.emoji} {list.title}</button>
          : <Link to={'/spelling/' + list.id} className="btn-ghost h-10"><Icon name="back" />{list.emoji} {list.title}</Link>}
        <span className="font-kid font-bold text-xl">{KINDS[mode]}</span>
      </div>
      {res && (
        <div role="status" className="card p-4 flex flex-wrap items-center gap-3">
          <strong className="font-display text-2xl">{res.pct}%</strong>
          <span className="flex-1 min-w-[180px] text-[15px]">Qanday davom etamiz?{!user && !share && ' XP uchun hisobga kiring.'}</span>
          {share ? <>
            {mode !== 'test' && <button type="button" className="btn-dark h-11" onClick={() => share.start('test')}>📝 Shu so‘zlardan test</button>}
            <button type="button" className="btn-ghost h-11" onClick={() => share.start(mode)}>🔁 Yana bir bor</button>
            <button type="button" className="btn-ghost h-11" onClick={share.exit}>So‘zlarga qaytish</button>
          </> : <>
            {mode !== 'test' && <Link to={`/spelling/${list.id}/test`} className="btn-dark h-11">📝 Shu so‘zlardan test</Link>}
            <Link to={'/spelling/' + list.id} className="btn-ghost h-11">Ro‘yxatga qaytish</Link>
          </>}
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
        <Pic item={words[s.i]} />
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
        <Pic item={words[i]} />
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
            <button type="button" onClick={() => speak(w.w)}><Pic item={w} className="sp-mini" />{w.w}</button>
            <small>{answers ? (miss[k] ? <s>{answers[k]}</s> : '✓') : miss[k] ? `${miss[k]} xato` : '⭐'}</small>
          </li>
        ))}
      </ul>
    </div>
  )
}

// Ustoz muharriri: so'zlarni yozadi → imlo, rasm va tarjima avtomatik → tuzatadi → saqlaydi (hamma ko'radi)
const STATUS = { true: ['✓ To‘g‘ri', 'bg-green-50 text-green-800'], false: ['⚠️ Imlo xato bo‘lishi mumkin', 'bg-amber-50 text-amber-800'], null: ['? Tekshirib bo‘lmadi', 'bg-paper text-muted'] }
const auto = () => import('../lib/wordAuto.js')

function Editor({ list }) {
  const { user } = useApp()
  const nav = useNavigate()
  const [title, setTitle] = useState(list?.title || '')
  const [text, setText] = useState(list ? list.words.map((w) => w.w).join(', ') : '')
  const [rows, setRows] = useState(list ? list.words.map((w) => ({ ...w, ok: true, suggest: [] })) : [])
  const [busy, setBusy] = useState('')
  const [err, setErr] = useState('')
  if (!user || !isStaff(user.role)) return <Navigate to={'/login?next=' + encodeURIComponent(list ? `/spelling/${list.id}/edit` : '/spelling/new')} replace />
  if (list && !canEdit(user, list)) return <Navigate to={'/spelling/' + list.id} replace />

  const set = (k, patch) => setRows((r) => r.map((x, i) => (i === k ? { ...x, ...patch } : x)))
  // Matndagi so'zni almashtirish/o'chirish (qayta tekshirishda ham saqlansin)
  const swapInText = (from, to) => setText((t) => t.split(/([\s,;.]+)/).map((p) => (p && /[a-z]/i.test(p) && (p.toLowerCase().replace(/[^a-z]/g, '') === from) ? to : p)).join('').replace(/^[\s,;.]+|[\s,;.]+$/g, ''))

  async function check() {
    const { splitWords, autoWord } = await auto()
    const ws = splitWords(text)
    if (ws.length < 3) return setErr('Kamida 3 ta so‘z yozing (ko‘pi bilan 20 ta).')
    setErr(''); setBusy('Tekshirilmoqda: imlo, rasm va tarjima…')
    const old = new Map(rows.map((r) => [r.w, r]))
    setRows(await Promise.all(ws.map((w) => old.get(w) || autoWord(w))))
    setBusy('')
  }
  async function fixWord(k, raw) {
    const { spellClean, autoWord } = await auto()
    const w = spellClean(raw), was = rows[k].w
    if (!w || w === was) return set(k, { draft: undefined })
    if (rows.some((r, i) => i !== k && r.w === w)) return set(k, { draft: undefined })
    swapInText(was, w)
    set(k, { w, draft: undefined, busy: true })
    const res = await autoWord(w)
    setRows((r) => r.map((x) => (x.w === w ? res : x)))
  }
  function remove(k) { swapInText(rows[k].w, ''); setRows((r) => r.filter((_, i) => i !== k)) }

  async function save() {
    if (!title.trim()) return setErr('Ro‘yxat nomini yozing.')
    if (rows.length < 3) return setErr('Avval “Tekshirish” tugmasini bosing (kamida 3 ta so‘z).')
    if (rows.some((r) => r.ok === false)) return setErr('Sariq belgilangan so‘zlarni tuzating yoki “To‘g‘ri, qoldirish”ni bosing.')
    setErr(''); setBusy('Saqlanmoqda…')
    const id = list?.rowId || crypto.randomUUID()
    try {
      await api.saveGameSet(user.id, 'spelling', { id, title: title.trim().slice(0, 60), data: { author: user.fullName || user.name || '', words: rows.map(({ w, uz, e, img }) => ({ w, uz: uz || '', e: e || '🔤', img: safeImg(img) })) } })
      await loadTeacherLists(true)
      nav('/spelling/t-' + id)
    } catch (e) { setErr('Saqlanmadi: ' + e.message); setBusy('') }
  }

  return (
    <div className="flex flex-col gap-5" style={vars}>
      <Link to={list ? '/spelling/' + list.id : '/spelling'} className="btn-ghost h-10 self-start"><Icon name="back" />Orqaga</Link>
      <div className="rounded-[28px] p-6 sm:p-7" style={{ background: tint(SOFT) }}>
        <p className="eyebrow">Spelling · ustoz uchun</p>
        <h1 className="text-3xl font-bold font-kid">{list ? '✏️ Ro‘yxatni tahrirlash' : '➕ Yangi ro‘yxat'}</h1>
        <p className="mt-1 text-ink/75">So‘zlarni yozing va “Tekshirish”ni bosing: imlo tekshiriladi, rasm va o‘zbekcha tarjima avtomatik qo‘yiladi. Saqlangan ro‘yxatni saytdagi hamma ko‘radi. Ro‘yxatni tahrirlasangiz, ota-onalardagi havola o‘zgarmaydi: unda yangi so‘zlar chiqadi.</p>
      </div>
      <div className="card p-5 flex flex-col gap-4">
        <label className="flex flex-col gap-1 font-semibold">Ro‘yxat nomi
          <input className="input" value={title} maxLength={60} onChange={(e) => setTitle(e.target.value)} placeholder="Masalan: Unit 5 — My Pet" />
        </label>
        <label className="flex flex-col gap-1 font-semibold">So‘zlar <small className="font-normal text-muted">vergul yoki yangi qatordan, 3–20 ta</small>
          <textarea className="input h-auto py-3 text-[17px]" rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder="rabbit, carrot, jump, soft" lang="en" spellCheck={false} />
        </label>
        <button type="button" className="btn-dark h-12 self-start" onClick={check} disabled={!!busy}><Icon name="search" size={18} />Tekshirish: imlo, rasm, tarjima</button>
      </div>

      {rows.length > 0 && (
        <ol className="flex flex-col gap-3">
          {rows.map((r, k) => {
            const [label, cls] = STATUS[r.busy ? 'null' : String(r.ok)]
            return (
              <li key={k} className="card p-4 flex flex-wrap items-start gap-4">
                <span className="sp-erow-pic"><Pic item={r} /></span>
                <div className="flex-1 min-w-[220px] flex flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <input className="input w-auto flex-1 min-w-[140px] font-kid text-xl" lang="en" value={r.draft ?? r.w} aria-label="So‘z"
                      onChange={(e) => set(k, { draft: e.target.value })} onBlur={(e) => fixWord(k, e.target.value)} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} spellCheck={false} />
                    <span className={`chip ${cls}`}>{r.busy ? '⏳ Tekshirilmoqda' : label}</span>
                  </div>
                  {r.ok === false && !r.busy && (
                    <div className="flex flex-wrap items-center gap-2 text-[15px]">
                      {r.suggest.length > 0 && <span>Balki:</span>}
                      {r.suggest.map((x) => <button key={x} type="button" lang="en" className="btn-ghost h-10 font-kid text-lg" onClick={() => fixWord(k, x)}>{x}</button>)}
                      <button type="button" className="btn-ghost h-10" onClick={() => set(k, { ok: true })}>To‘g‘ri, qoldirish</button>
                    </div>
                  )}
                  <div className="flex flex-wrap items-center gap-2">
                    <input className="input w-auto flex-1 min-w-[160px]" value={r.uz} onChange={(e) => set(k, { uz: e.target.value.slice(0, 60) })} placeholder="O‘zbekcha tarjima" aria-label="O‘zbekcha tarjima" />
                    <input className="input w-20 text-center text-2xl" value={r.e} onChange={(e) => set(k, { e: e.target.value.slice(0, 8), img: '' })} aria-label="Rasm o‘rniga emoji" title="Emoji yozsangiz, rasm o‘rniga chiqadi" />
                    {r.img && <button type="button" className="btn-ghost h-11" onClick={() => set(k, { img: '', e: r.e || '🔤' })}>Rasmni olib tashlash</button>}
                  </div>
                </div>
                <button type="button" className="btn-ghost h-11 w-11 p-0" onClick={() => remove(k)} aria-label={`${r.w} so‘zini o‘chirish`}><Icon name="x" size={18} /></button>
              </li>
            )
          })}
        </ol>
      )}

      {(err || busy) && <p role="status" className={`font-semibold ${err ? 'text-red-800' : 'text-muted'}`}>{err || busy}</p>}
      {rows.length > 0 && <button type="button" className="kid-btn sp-again self-start" onClick={save} disabled={!!busy}>💾 Saqlash</button>}
    </div>
  )
}
