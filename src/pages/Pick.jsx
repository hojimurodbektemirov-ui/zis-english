import { useEffect, useRef, useState } from 'react'
import { Icon, shuffle } from '../components/ui.jsx'
import { parseQuestions, readQuestionFile, deal, scoreOf, leaders, MAX_QUESTIONS, SAMPLE } from '../lib/pick.js'
import { useGameText } from '../lib/gameLang.js'
import { useGameSets } from '../lib/useGameSets.js'
import { useApp } from '../App.jsx'
import SaveStatus from '../components/SaveStatus.jsx'

const KEY = 'zis-pick'
const DRAFT = 'zis-pick-draft'
const TIMES = [10, 20, 30, 45, 60, 90, 120, 180, 300]
const MAX_TEAMS = 6
// Nomi bo'sh jamoa tanlangan tilda (Team 1, Команда 1, 1-jamoa) ko'rinadi
const TEAMS = [{ id: 1, name: '' }, { id: 2, name: '' }]
const DEFAULTS = { teams: TEAMS, seconds: 60, bonus: true }
const newGame = (list, old = DEFAULTS, { sample = false, setId = null } = {}) => ({ setId, teams: old.teams, seconds: old.seconds, bonus: old.bonus, list, sample, cards: deal(list, shuffle) })

const keyFor = (key, user) => (user ? `${key}:${user.id}` : key)
const isStaff = (user) => ['teacher', 'admin'].includes(user?.role)

// Taxta shu brauzerda saqlanadi: dars paytida sahifa yangilansa ham ochilgan raqamlar yo'qolmaydi
function load(user) {
  try {
    // Har hisobning taxtasi alohida; kirishdan oldin boshlangan o'yin faqat o'qituvchiga ko'chadi (ichida javoblar bor)
    const g = JSON.parse(localStorage.getItem(keyFor(KEY, user)) ?? (isStaff(user) ? localStorage.getItem(KEY) : null))
    const ok = (x) => Array.isArray(x) && x.length > 0 && x.every((c) => typeof c.q === 'string')
    // Eski saqlangan o'yinda ro'yxat o'rnida matn (text) turadi
    if (ok(g.cards)) return { ...DEFAULTS, ...g, teams: (g.teams || TEAMS).map((t) => (t.name === `${t.id}-jamoa` ? { ...t, name: '' } : t)), list: ok(g.list) ? g.list : parseQuestions(g.text), sample: g.sample ?? g.text === SAMPLE }
  } catch (e) {}
  return newGame(parseQuestions(SAMPLE), DEFAULTS, { sample: true })
}

// Raqam tanla (Pick a Number): raqamlangan konvertlar, har birining ichida tasodifiy savol
export default function Pick() {
  const { user } = useApp()
  return <Game key={user?.id || 'guest'} user={user} />
}

function Game({ user }) {
  const { pick: L } = useGameText()
  const sets = useGameSets('pick', user)
  const [game, setGame] = useState(() => load(user))
  const [open, setOpen] = useState(null)
  const [editing, setEditing] = useState(null) // { id, title, rows } — tahrirlanayotgan to'plam
  useEffect(() => { try { localStorage.setItem(keyFor(KEY, user), JSON.stringify(game)) } catch (e) {} }, [game])

  const left = game.cards.filter((c) => !c.done).length
  const setCard = (i, patch) => setGame((g) => ({ ...g, cards: g.cards.map((c, k) => (k === i ? { ...c, ...patch } : c)) }))
  const pick = (i) => { setOpen(i); setCard(i, { done: true }) }
  const nameOf = (t) => t.name.trim() || L.team(t.id)
  const result = () => { const { top, teams } = leaders(game.cards, game.teams); return teams.length ? (teams.length > 1 ? L.tie : L.win)(teams.map(nameOf).join(', '), top) : '' }
  const set = (patch) => setGame((g) => ({ ...g, ...patch }))

  // Raqam tortish: nur ochilmagan konvertlar ustida yugurib, sekinlashib bittasida to'xtaydi
  const [spin, setSpin] = useState(null)
  const spinT = useRef(null)
  useEffect(() => () => clearTimeout(spinT.current), [])
  function draw() {
    const closed = shuffle(game.cards.map((c, i) => (c.done ? -1 : i)).filter((i) => i >= 0))
    if (closed.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return pick(closed[0])
    let k = 0
    const step = () => {
      if (k === 16) { setSpin(null); return pick(closed[k % closed.length]) }
      setSpin(closed[++k % closed.length])
      spinT.current = setTimeout(step, k === 16 ? 700 : 60 + k * 14)
    }
    step()
  }
  const setTeams = (fn) => setGame((g) => ({ ...g, teams: fn(g.teams) }))

  const titleOf = (x, i) => x.title.trim() || L.setN(i + 1)
  const current = sets.items.findIndex((x) => x.id === game.setId)
  // Eski, hali to'plamga saqlanmagan o'yin savollari ham yo'qolmaydi: yangi to'plamga tayyor holda tushadi
  const create = () => setEditing({ id: null, title: '', rows: game.sample || game.setId ? [BLANK] : game.list })
  function play(x) { setGame(newGame(x.data.list, game, { setId: x.id })); scrollTo({ top: 0, behavior: 'smooth' }) }
  function keep(title, list, start) {
    const id = editing.id || crypto.randomUUID()
    sets.save({ id, title, data: { list } })
    // Taxtada shu to'plam turib, hali birorta raqam ochilmagan bo'lsa, u ham yangilanadi
    if (start || (game.setId === id && game.cards.every((c) => !c.done))) setGame(newGame(list, game, { setId: id }))
    setEditing(null); scrollTo(0, 0)
  }

  if (editing) return <Editor user={user} set={editing} onCancel={() => setEditing(null)} onSave={keep} onSample={game.sample ? null : () => { setGame(newGame(parseQuestions(SAMPLE), game, { sample: true })); setEditing(null) }} />
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-xl">
          <h1 className="text-4xl sm:text-5xl font-bold">{L.title}</h1>
          <p className="mt-2 text-muted text-lg">{game.sample ? L.sample : current >= 0 ? titleOf(sets.items[current], current) : L.intro}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn-ghost" onClick={() => setGame(newGame(game.list, game, game))} disabled={spin != null}><Icon name="refresh" />{L.reshuffle}</button>
          <button className="btn-indigo" onClick={create} disabled={spin != null}><Icon name="pen" />{L.write}</button>
        </div>
      </div>

      <section aria-label={L.board} className="pick-board">
        <ol className="pick-grid">
          {game.cards.map((c, i) => (
            <li key={i}>
              <button className={`pick-env ${c.done ? 'is-open' : ''} ${spin === i ? 'is-spin' : ''}`} onClick={() => spin == null && pick(i)} aria-label={L.num(i + 1) + (c.done ? `, ${L.opened}` : '')}>
                <span className="pick-body" /><span className="pick-flap" /><span className="pick-seal">{i + 1}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
          {left > 0 && <button className="btn bg-lime text-ink h-11" onClick={draw} disabled={spin != null}><Icon name="target" />{L.draw}</button>}
          <p className={left ? 'text-white/75' : 'text-xl font-bold text-lime'} aria-live="polite">{left ? L.left(left) : `${L.over} ${result()}`}</p>
          <div className="pick-set sm:ml-auto">
            <label title={L.bonusTip}><input type="checkbox" checked={game.bonus} onChange={(e) => set({ bonus: e.target.checked })} />{L.bonus}</label>
            <label>{L.time}<select value={game.seconds} onChange={(e) => set({ seconds: Number(e.target.value) })}>{TIMES.map((v) => <option key={v} value={v}>{v < 60 ? L.sec(v) : L.min(v / 60)}{v === 20 && ` (${L.blitz})`}</option>)}</select></label>
          </div>
        </div>
        <ul aria-label={L.scores} className="mt-4 flex flex-wrap gap-3">
          {game.teams.map((t) => (
            <li key={t.id} className="pick-team">
              <strong aria-label={L.points(scoreOf(game.cards, t.id))}>{scoreOf(game.cards, t.id)}</strong>
              <input value={t.name} maxLength={24} placeholder={L.team(t.id)} aria-label={L.teamName} onChange={(e) => setTeams((ts) => ts.map((x) => (x.id === t.id ? { ...x, name: e.target.value } : x)))} />
              <button onClick={() => setTeams((ts) => ts.filter((x) => x.id !== t.id))} aria-label={L.dropTeam(nameOf(t))}><Icon name="x" size={16} /></button>
            </li>
          ))}
          {game.teams.length < MAX_TEAMS && (
            <li><button className="btn h-14 text-white border border-white/25 hover:bg-white/10" onClick={() => setTeams((ts) => { const id = Math.max(0, ...ts.map((x) => x.id), ...game.cards.map((c) => c.won || 0)) + 1; return [...ts, { id, name: '' }] })}><Icon name="plus" />{L.addTeam}</button></li>
          )}
        </ul>
      </section>

      <section aria-labelledby="pick-sets" className="card p-4 sm:p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <h2 id="pick-sets" className="text-2xl font-bold">{L.sets}</h2>
          <SaveStatus state={sets.state} retry={sets.refresh} next="/pick" />
        </div>
        {sets.items.length ? (
          <ul className="divide-y divide-line">
            {sets.items.map((x, i) => (
              <li key={x.id} className="py-3 flex flex-wrap items-center gap-x-4 gap-y-3">
                <div className="min-w-0 flex-1 basis-[200px]">
                  <p className="font-bold text-lg break-words">{titleOf(x, i)}</p>
                  <p className="text-muted">{L.setCount(x.data.list.length)}{x.id === game.setId && <b className="text-indigo"> · {L.playing}</b>}</p>
                </div>
                <div className="flex gap-2">
                  <button className="btn-indigo h-11" disabled={spin != null} onClick={() => play(x)}>{L.play}</button>
                  <button className="btn-ghost h-11 px-4" disabled={spin != null} onClick={() => { setEditing({ id: x.id, title: x.title, rows: x.data.list }); scrollTo(0, 0) }}><Icon name="pen" size={18} />{L.edit}</button>
                  <button className="btn-ghost h-11 px-3" disabled={spin != null} aria-label={L.dropSet(titleOf(x, i))} title={L.dropSet(titleOf(x, i))} onClick={() => { if (confirm(L.dropSetAsk(titleOf(x, i)))) sets.remove(x.id) }}><Icon name="x" size={18} /></button>
                </div>
              </li>
            ))}
          </ul>
        ) : <p className="text-muted">{L.setsEmpty}</p>}
      </section>

      {open != null && <Question n={open + 1} card={game.cards[open]} pts={game.bonus && game.cards[open].x2 ? 2 : 1} seconds={game.seconds} teams={game.teams} nameOf={nameOf} onWin={(id, pts) => setCard(open, { won: id, pts })} onClose={() => setOpen(null)} />}
    </div>
  )
}

// Vaqt savol o'qib bo'lingach boshlanadi, 10 soniya qolganda va oxirida signal beradi
function useCountdown(seconds) {
  const [left, setLeft] = useState(seconds)
  const [running, setRunning] = useState(false)
  const [fresh, setFresh] = useState(true)
  const end = useRef(0); const audio = useRef(null); const warned = useRef(seconds <= 10)
  useEffect(() => {
    if (!running) return
    const t = setInterval(() => {
      const s = Math.max(0, Math.ceil((end.current - Date.now()) / 1000))
      setLeft(s)
      if (!s) { setRunning(false); beep(audio.current, 440, 1.4) }
      else if (s <= 10 && !warned.current) { warned.current = true; beep(audio.current, 880, 0.35) }
    }, 200)
    return () => clearInterval(t)
  }, [running])
  useEffect(() => () => { audio.current?.close() }, [])
  function start() {
    try { audio.current ||= new AudioContext() } catch (e) {}
    const s = left || seconds
    if (!left) warned.current = seconds <= 10
    setLeft(s); setFresh(false); end.current = Date.now() + s * 1000; setRunning(true)
  }
  function add(s) { end.current += s * 1000; setLeft((l) => l + s) }
  return { left, running, fresh, start, add, stop: () => setRunning(false) }
}
function beep(ctx, hz, sec) {
  if (!ctx) return
  const o = ctx.createOscillator(), g = ctx.createGain()
  o.frequency.value = hz; o.connect(g).connect(ctx.destination)
  g.gain.setValueAtTime(0.25, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + sec)
  o.start(); o.stop(ctx.currentTime + sec)
}

function Question({ n, card, pts, seconds, teams, nameOf, onWin, onClose }) {
  const { pick: L } = useGameText()
  const clock = useCountdown(seconds)
  const ref = useRef(null)
  const [shown, setShown] = useState(false)
  useEffect(() => { ref.current.showModal() }, [])
  const size = card.q.length < 90 ? 'text-3xl sm:text-5xl' : card.q.length < 260 ? 'text-2xl sm:text-4xl' : 'text-xl sm:text-2xl'
  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="pick-q" className="pick-card bg-white text-ink">
      <div className="flex flex-col gap-7 p-6 sm:p-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="pick-num" aria-label={L.num(n)}>{n}</span>
            {pts > 1 && <p className="pop text-xl sm:text-2xl font-bold text-indigo">{L.mystery(pts)}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <span role="timer" className={`font-display text-4xl sm:text-5xl font-bold tabular-nums ${clock.left <= 10 ? 'text-red-700' : ''}`}>{Math.floor(clock.left / 60)}:{String(clock.left % 60).padStart(2, '0')}</span>
            <button className="btn-ghost" onClick={clock.running ? clock.stop : clock.start}>{clock.running ? L.stop : clock.fresh ? L.start : clock.left ? L.resume : L.again}</button>
            <button className="btn-ghost px-4" onClick={() => clock.add(10)} aria-label={L.add10}>{L.plus10}</button>
          </div>
        </div>
        {clock.left === 0 && <p role="alert" className="rounded-2xl bg-red-100 text-red-800 px-5 py-3 text-xl font-bold">{L.timeUp}</p>}
        <p id="pick-q" className={`font-display font-bold tracking-tight leading-[1.2] whitespace-pre-line break-words ${size}`}>{card.q}</p>
        {shown && <p role="status" className="rounded-2xl bg-green-100 text-green-800 px-5 py-4 text-xl sm:text-3xl font-bold break-words">{card.a}</p>}
        {teams.length > 0 && (
          <div role="group" aria-label={L.who} className="flex flex-wrap items-center gap-2">
            <span className="text-muted font-semibold mr-1">{L.who}</span>
            {teams.map((t) => {
              const on = card.won === t.id
              return <button key={t.id} aria-pressed={on} onClick={() => { clock.stop(); onWin(on ? null : t.id, pts) }} className={on ? 'btn bg-lime text-ink' : 'btn-ghost'}>{on && <Icon name="check" size={18} />}{nameOf(t)}{on && ` +${card.pts || 1}`}</button>
            })}
          </div>
        )}
        <div className="flex flex-wrap gap-3">
          {card.a && !shown && <button className="btn-indigo" onClick={() => { clock.stop(); setShown(true) }}>{L.show}</button>}
          <button className="btn-ghost" onClick={() => ref.current.close()}>{L.back}</button>
        </div>
      </div>
    </dialog>
  )
}

const BLANK = { q: '', a: '' }
// Yozilayotgan to'plam qoralamasi alohida saqlanadi: "Saqlash" bosilmay sahifa yopilsa ham yo'qolmaydi
function loadDraft(key, set, user) {
  try {
    const old = !set.id && (!user || isStaff(user)) ? localStorage.getItem(DRAFT) : null
    const raw = JSON.parse(localStorage.getItem(key) ?? old)
    const d = Array.isArray(raw) ? { title: '', rows: raw } : raw // eski qoralamada faqat qatorlar bor
    if (typeof d.title === 'string' && d.rows.length && d.rows.every((r) => typeof r.q === 'string' && typeof r.a === 'string')) return d
  } catch (e) {}
  return { title: set.title, rows: set.rows }
}

function Editor({ user, set, onCancel, onSave, onSample }) {
  const { pick: L, err: E } = useGameText()
  const draft = `${DRAFT}:${user?.id || 'guest'}:${set.id || 'new'}`
  const [first] = useState(() => loadDraft(draft, set, user))
  const [title, setTitle] = useState(first.title)
  const [rows, setRows] = useState(first.rows)
  const [msg, setMsg] = useState(null)
  const file = useRef(null); const box = useRef(null); const focusTo = useRef(null)
  useEffect(() => { if (title === set.title && rows === set.rows) return; try { localStorage.setItem(draft, JSON.stringify({ title, rows })) } catch (e) {} }, [title, rows])
  function save(start) {
    try { localStorage.removeItem(draft); if (!set.id) localStorage.removeItem(DRAFT) } catch (e) {}
    onSave(title.trim(), list, start)
  }
  // Yangi qator chizilgach, kursor unga o'tadi
  useEffect(() => { if (focusTo.current != null) { box.current.querySelector(`[data-q="${focusTo.current}"]`)?.focus(); focusTo.current = null } }, [rows])

  const list = rows.map((r) => ({ q: r.q.trim(), a: r.a.trim() })).filter((r) => r.q)
  const orphan = rows.findIndex((r) => r.a.trim() && !r.q.trim())
  const tooMany = list.length > MAX_QUESTIONS
  const bad = !list.length || tooMany || orphan >= 0
  const edit = (i, patch) => setRows((rs) => rs.map((r, k) => (k === i ? { ...r, ...patch } : r)))
  function next(i) {
    if (i + 1 < rows.length) return box.current.querySelector(`[data-q="${i + 1}"]`).focus()
    if (rows.length >= MAX_QUESTIONS) return
    focusTo.current = rows.length
    setRows((rs) => [...rs, BLANK])
  }
  const enter = (e, go) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); go() } }
  // Bir nechta savol nusxalab qo'yilsa, har biri o'z qatoriga tushadi
  function paste(e, i) {
    const t = e.clipboardData.getData('text')
    const found = /[\r\n]/.test(t) ? parseQuestions(t) : []
    if (!found.length || (found.length === 1 && rows[i].q.trim())) return
    e.preventDefault()
    setRows((rs) => [...rs.slice(0, i), ...(rs[i].q.trim() ? [rs[i]] : []), ...found, ...rs.slice(i + 1)])
    setMsg({ ok: true, text: L.pasted(found.length) })
  }
  async function upload(e) {
    const f = e.target.files[0]; e.target.value = ''
    if (!f) return
    try {
      const found = parseQuestions(await readQuestionFile(f))
      if (!found.length) throw new Error('empty')
      setRows((rs) => [...rs.filter((r) => r.q.trim() || r.a.trim()), ...found])
      setMsg({ ok: true, text: L.added(f.name, found.length) })
    } catch (err) { setMsg({ ok: false, text: err.message === 'empty' ? E.empty(f.name) : E[err.message] || E.broken }) }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-4xl font-bold">{set.id ? L.editSet : L.newSet}</h1>
          <p className="mt-2 text-muted text-lg">{L.editIntro}</p>
        </div>
        <button className="btn-ghost" onClick={() => file.current.click()}><Icon name="plus" />{L.file}</button>
        <input ref={file} type="file" accept=".docx,.txt" onChange={upload} className="hidden" aria-label={L.fileLabel} />
      </div>
      {msg && <p role={msg.ok ? 'status' : 'alert'} className={`rounded-2xl px-4 py-3 font-semibold ${msg.ok ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{msg.text}</p>}

      <label className="flex flex-col gap-2 font-semibold max-w-xl">{L.setTitle}<input className="input" value={title} maxLength={60} placeholder={L.setHint} onChange={(e) => setTitle(e.target.value)} /></label>
      <div className="card p-4 sm:p-6 flex flex-col gap-4">
        <ol ref={box} className="flex flex-col gap-4">
          {rows.map((r, i) => (
            <li key={i} className="pick-row">
              <span className="pick-row-n" aria-hidden="true">{i + 1}</span>
              <textarea data-q={i} rows={1} value={r.q} aria-label={L.q(i + 1)} placeholder={L.q(i + 1)} enterKeyHint="next" className="pick-q border border-line bg-white focus:border-indigo"
                onChange={(e) => edit(i, { q: e.target.value })} onPaste={(e) => paste(e, i)} onKeyDown={(e) => enter(e, () => box.current.querySelector(`[data-a="${i}"]`).focus())} />
              <input data-a={i} value={r.a} aria-label={L.a(i + 1)} placeholder={L.aHint} enterKeyHint="next" className="input pick-a"
                onChange={(e) => edit(i, { a: e.target.value })} onKeyDown={(e) => enter(e, () => next(i))} />
              <button onClick={() => setRows((rs) => (rs.length > 1 ? rs.filter((_, k) => k !== i) : [BLANK]))} aria-label={L.dropQ(i + 1)} className="pick-row-x w-10 h-12 grid place-items-center rounded-xl text-muted hover:text-red-700 hover:bg-red-50"><Icon name="x" size={18} /></button>
            </li>
          ))}
        </ol>
        <button className="btn-ghost self-start sm:ml-14" disabled={rows.length >= MAX_QUESTIONS} onClick={() => next(rows.length - 1)}><Icon name="plus" />{L.addQ(rows.length + 1)}</button>
      </div>
      <p className="text-[15px] text-muted max-w-3xl">{L.help}</p>

      {orphan >= 0 && <p role="alert" className="rounded-2xl px-4 py-3 font-semibold bg-red-100 text-red-800">{L.orphan(orphan + 1)}</p>}
      {tooMany && <p role="alert" className="rounded-2xl px-4 py-3 font-semibold bg-red-100 text-red-800">{L.tooMany(MAX_QUESTIONS, list.length)}</p>}
      <div className="flex flex-wrap gap-3">
        <button className="btn-indigo" disabled={bad} onClick={() => save(false)}><Icon name="check" />{L.save}</button>
        <button className="btn-ghost" disabled={bad} onClick={() => save(true)}>{list.length ? L.goN(list.length) : L.go}</button>
        <button className="btn-ghost" onClick={onCancel}>{L.toBoard}</button>
        {onSample && <button className="btn-ghost" onClick={onSample}>{L.openSample}</button>}
      </div>
    </div>
  )
}
