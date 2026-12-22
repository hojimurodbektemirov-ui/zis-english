import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { Icon, speak, tone, tint } from '../components/ui.jsx'
import ParticleGlyph from '../components/ParticleGlyph.jsx'
import { Confetti } from '../components/Celebrate.jsx'
import { SpellingPlayer, Pic } from '../components/Spelling.jsx'
import { useApp } from '../App.jsx'
import { EARNS_XP, isStaff } from '../lib/engine.js'
import { api } from '../lib/api.js'
import { QWERTY, ABC_ROWS, STEPS, checkTest, wordScore, stars, safeImg } from '../lib/spelling.js'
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
  teacherCache = rows.map((r) => ({
    id: 't-' + r.id, rowId: r.id, userId: r.userId, emoji: '📝', title: String(r.title || ''), author: String(r.data?.author || '').slice(0, 60),
    words: (Array.isArray(r.data?.words) ? r.data.words : []).filter((w) => /^[a-z]{2,20}$/.test(w?.w))
      .map((w) => ({ w: w.w, uz: String(w.uz || '').slice(0, 60), e: String(w.e || '🔤').slice(0, 8), img: safeImg(w.img) })),
  })).filter((l) => l.words.length >= 2)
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
  if (!mode) return <ListHome list={list} />
  if (!KINDS[mode]) return <Navigate to={'/spelling/' + id} replace />
  return <Run key={id + mode} list={list} mode={mode} />
}

function ListCard({ l, best }) {
  return (
    <li>
      <Link to={'/spelling/' + l.id} className="card p-5 h-full flex flex-col gap-2 hover:border-ink transition">
        <span className="flex items-center gap-3">
          <span className="w-14 h-14 rounded-2xl grid place-items-center text-3xl shrink-0" style={{ background: tint(SOFT) }}>{l.emoji}</span>
          <span className="flex-1 min-w-0"><strong className="block text-xl font-kid">{l.title}</strong><small className="text-muted">{l.words.length} so‘z{l.author && ` · Ustoz: ${l.author}`}</small></span>
          {best[l.id + '-test'] != null && <span className="chip bg-green-50 text-green-800 shrink-0">Test {best[l.id + '-test']}%</span>}
        </span>
        <span lang="en" className="text-[15px] text-muted">{l.words.map((w) => w.w).join(', ')}</span>
      </Link>
    </li>
  )
}
const GRID = 'grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(min(280px,100%),1fr))]'

function Lists({ teacher }) {
  const { user } = useApp()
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
      {user && isStaff(user.role) && (
        <Link to="/spelling/new" className="kid-btn sp-big is-main" style={vars}><span>➕ Yangi ro‘yxat</span><small>So‘zlarni yozing — rasm, tarjima va imlo tekshiruvi avtomatik</small></Link>
      )}
      {teacher?.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-2xl font-bold font-kid">👩‍🏫 Ustozlar ro‘yxatlari</h2>
          <ol className={GRID}>{teacher.map((l) => <ListCard key={l.id} l={l} best={best} />)}</ol>
        </section>
      )}
      <section className="flex flex-col gap-3">
        {teacher?.length > 0 && <h2 className="text-2xl font-bold font-kid">📚 Tayyor ro‘yxatlar</h2>}
        <ol className={GRID}>{SPELL_LISTS.map((l) => <ListCard key={l.id} l={l} best={best} />)}</ol>
      </section>
    </div>
  )
}

function ListHome({ list }) {
  const { user } = useApp()
  const nav = useNavigate()
  const best = readBest()
  async function del() {
    if (!window.confirm(`“${list.title}” ro‘yxati o‘chirilsinmi? Uni qaytarib bo‘lmaydi.`)) return
    try { await api.removeGameSet(list.rowId); await loadTeacherLists(true); nav('/spelling') } catch (e) { window.alert('O‘chirilmadi: ' + e.message) }
  }
  return (
    <div className="flex flex-col gap-5" style={vars}>
      <Link to="/spelling" className="btn-ghost h-10 self-start"><Icon name="back" />Barcha ro‘yxatlar</Link>
      <div className="rounded-[28px] p-6 sm:p-7" style={{ background: tint(SOFT) }}>
        <p className="eyebrow">Spelling · {list.words.length} so‘z</p>
        <h1 className="text-4xl font-bold font-kid">{list.emoji} {list.title}</h1>
        <p className="mt-1 text-ink/75">Mana mashq qilinadigan so‘zlar. Diqqat bilan o‘qing — so‘zni bossangiz, eshitasiz.{list.author && ` Ro‘yxat muallifi: ${list.author}.`}</p>
        {canEdit(user, list) && (
          <div className="flex flex-wrap gap-2 mt-3">
            <Link to={`/spelling/${list.id}/edit`} className="btn-dark h-11"><Icon name="pen" size={18} />Tahrirlash</Link>
            <button type="button" className="btn-ghost h-11" onClick={del}><Icon name="x" size={18} />O‘chirish</button>
          </div>
        )}
      </div>
      <ul className="sp-words" lang="en">
        {list.words.map((w) => (
          <li key={w.w}><button type="button" onClick={() => speak(w.w)}><Pic item={w} className="sp-mini" /><b>{w.w}</b><small lang="uz">{w.uz}</small></button></li>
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
        <p className="mt-1 text-ink/75">So‘zlarni yozing va “Tekshirish”ni bosing: imlo tekshiriladi, rasm va o‘zbekcha tarjima avtomatik qo‘yiladi. Saqlangan ro‘yxatni saytdagi hamma ko‘radi.</p>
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
