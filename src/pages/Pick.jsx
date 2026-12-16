import { useEffect, useRef, useState } from 'react'
import { Icon, shuffle } from '../components/ui.jsx'
import { parseQuestions, readQuestionFile, scoreOf, resultText, MAX_QUESTIONS, SAMPLE } from '../lib/pick.js'

const KEY = 'zis-pick'
const SECONDS = 60
const MAX_TEAMS = 6
const TEAMS = [{ id: 1, name: '1-jamoa' }, { id: 2, name: '2-jamoa' }]
const newGame = (text, teams = TEAMS) => ({ text, teams, cards: shuffle(parseQuestions(text)).map((c) => ({ ...c, done: false })) })

// Taxta shu brauzerda saqlanadi: dars paytida sahifa yangilansa ham ochilgan raqamlar yo'qolmaydi
function load() {
  try {
    const g = JSON.parse(localStorage.getItem(KEY))
    if (typeof g.text === 'string' && g.cards.length && g.cards.every((c) => typeof c.q === 'string')) return { ...g, teams: Array.isArray(g.teams) ? g.teams : TEAMS }
  } catch (e) {}
  return newGame(SAMPLE)
}

// Raqam tanla (Pick a Number): raqamlangan konvertlar, har birining ichida tasodifiy savol
export default function Pick() {
  const [game, setGame] = useState(load)
  const [open, setOpen] = useState(null)
  const [editing, setEditing] = useState(false)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(game)) } catch (e) {} }, [game])

  const left = game.cards.filter((c) => !c.done).length
  const setCard = (i, patch) => setGame((g) => ({ ...g, cards: g.cards.map((c, k) => (k === i ? { ...c, ...patch } : c)) }))
  const pick = (i) => { setOpen(i); setCard(i, { done: true }) }
  const setTeams = (fn) => setGame((g) => ({ ...g, teams: fn(g.teams) }))

  if (editing) return <Editor game={game} onCancel={() => setEditing(false)} onStart={(text) => { setGame(newGame(text, game.teams)); setEditing(false) }} />
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-xl">
          <h1 className="text-4xl sm:text-5xl font-bold">Raqam tanla</h1>
          <p className="mt-2 text-muted text-lg">{game.text === SAMPLE ? 'Bu namuna o‘yin: 20 ta raqam ortida 20 ta savol.' : 'Raqamni bosing — ortidagi savol ochiladi.'}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn-ghost" onClick={() => setGame(newGame(game.text, game.teams))}><Icon name="refresh" />Qayta aralashtirish</button>
          <button className="btn-indigo" onClick={() => setEditing(true)}><Icon name="pen" />Savollarni kiritish</button>
        </div>
      </div>

      <section aria-label="Raqamlar taxtasi" className="pick-board">
        <ol className="pick-grid">
          {game.cards.map((c, i) => (
            <li key={i}>
              <button className={`pick-env ${c.done ? 'is-open' : ''}`} onClick={() => pick(i)} aria-label={`${i + 1}-raqam${c.done ? ', ochilgan' : ''}`}>
                <span className="pick-body" /><span className="pick-flap" /><span className="pick-seal">{i + 1}</span>
              </button>
            </li>
          ))}
        </ol>
        <p className={`mt-5 ${left ? 'text-white/75' : 'text-xl font-bold text-lime'}`} aria-live="polite">{left ? `${left} ta raqam qoldi` : `Barcha raqamlar ochildi. ${resultText(game.cards, game.teams)}`}</p>
        <ul aria-label="Jamoalar hisobi" className="mt-4 flex flex-wrap gap-3">
          {game.teams.map((t) => (
            <li key={t.id} className="pick-team">
              <strong aria-label={`${scoreOf(game.cards, t.id)} ball`}>{scoreOf(game.cards, t.id)}</strong>
              <input value={t.name} maxLength={24} aria-label="Jamoa nomi" onChange={(e) => setTeams((ts) => ts.map((x) => (x.id === t.id ? { ...x, name: e.target.value } : x)))} />
              <button onClick={() => setTeams((ts) => ts.filter((x) => x.id !== t.id))} aria-label={`${t.name} jamoasini olib tashlash`}><Icon name="x" size={16} /></button>
            </li>
          ))}
          {game.teams.length < MAX_TEAMS && (
            <li><button className="btn h-14 text-white border border-white/25 hover:bg-white/10" onClick={() => setTeams((ts) => { const id = Math.max(0, ...ts.map((x) => x.id), ...game.cards.map((c) => c.won || 0)) + 1; return [...ts, { id, name: `${id}-jamoa` }] })}><Icon name="plus" />Jamoa qo‘shish</button></li>
          )}
        </ul>
      </section>

      {open != null && <Question n={open + 1} card={game.cards[open]} teams={game.teams} onWin={(id) => setCard(open, { won: id })} onClose={() => setOpen(null)} />}
    </div>
  )
}

// Zakovatdagidek 1 daqiqa: savol o'qib bo'lingach boshlanadi, javob ko'rsatilganda to'xtaydi
function useCountdown() {
  const [left, setLeft] = useState(SECONDS)
  const [running, setRunning] = useState(false)
  const end = useRef(0); const audio = useRef(null)
  useEffect(() => {
    if (!running) return
    const t = setInterval(() => {
      const s = Math.max(0, Math.ceil((end.current - Date.now()) / 1000))
      setLeft(s)
      if (!s) { setRunning(false); beep(audio.current) }
    }, 200)
    return () => clearInterval(t)
  }, [running])
  useEffect(() => () => { audio.current?.close() }, [])
  function start() {
    try { audio.current ||= new AudioContext() } catch (e) {}
    const s = left || SECONDS
    setLeft(s); end.current = Date.now() + s * 1000; setRunning(true)
  }
  return { left, running, start, stop: () => setRunning(false) }
}
function beep(ctx) {
  if (!ctx) return
  const o = ctx.createOscillator(), g = ctx.createGain()
  o.frequency.value = 660; o.connect(g).connect(ctx.destination)
  g.gain.setValueAtTime(0.25, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2)
  o.start(); o.stop(ctx.currentTime + 1.2)
}

function Question({ n, card, teams, onWin, onClose }) {
  const clock = useCountdown()
  const ref = useRef(null)
  const [shown, setShown] = useState(false)
  useEffect(() => { ref.current.showModal() }, [])
  const size = card.q.length < 90 ? 'text-3xl sm:text-5xl' : card.q.length < 260 ? 'text-2xl sm:text-4xl' : 'text-xl sm:text-2xl'
  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="pick-q" className="pick-card bg-white text-ink">
      <div className="flex flex-col gap-7 p-6 sm:p-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="pick-num" aria-label={`${n}-raqam`}>{n}</span>
          <div className="flex items-center gap-4">
            <span role="timer" className={`font-display text-4xl sm:text-5xl font-bold tabular-nums ${clock.left <= 10 ? 'text-red-700' : ''}`}>{Math.floor(clock.left / 60)}:{String(clock.left % 60).padStart(2, '0')}</span>
            <button className="btn-ghost" onClick={clock.running ? clock.stop : clock.start}>{clock.running ? 'To‘xtatish' : clock.left === SECONDS ? 'Vaqtni boshlash' : clock.left ? 'Davom etish' : 'Qayta boshlash'}</button>
          </div>
        </div>
        {clock.left === 0 && <p role="alert" className="rounded-2xl bg-red-100 text-red-800 px-5 py-3 text-xl font-bold">Vaqt tugadi!</p>}
        <p id="pick-q" className={`font-display font-bold tracking-tight leading-[1.2] whitespace-pre-line break-words ${size}`}>{card.q}</p>
        {shown && <p role="status" className="rounded-2xl bg-green-100 text-green-800 px-5 py-4 text-xl sm:text-3xl font-bold break-words">{card.a}</p>}
        {teams.length > 0 && (
          <div role="group" aria-label="Qaysi jamoa topdi?" className="flex flex-wrap items-center gap-2">
            <span className="text-muted font-semibold mr-1">Kim topdi?</span>
            {teams.map((t) => {
              const on = card.won === t.id
              return <button key={t.id} aria-pressed={on} onClick={() => { clock.stop(); onWin(on ? null : t.id) }} className={on ? 'btn bg-lime text-ink' : 'btn-ghost'}>{on && <Icon name="check" size={18} />}{t.name || 'Nomsiz jamoa'}{on && ' +1'}</button>
            })}
          </div>
        )}
        <div className="flex flex-wrap gap-3">
          {card.a && !shown && <button className="btn-indigo" onClick={() => { clock.stop(); setShown(true) }}>Javobni ko‘rsatish</button>}
          <button className="btn-ghost" onClick={() => ref.current.close()}>Raqamlarga qaytish</button>
        </div>
      </div>
    </dialog>
  )
}

function Editor({ game, onCancel, onStart }) {
  const [text, setText] = useState(game.text === SAMPLE ? '' : game.text)
  const [msg, setMsg] = useState(null)
  const file = useRef(null)
  const list = parseQuestions(text)
  const tooMany = list.length > MAX_QUESTIONS

  async function upload(e) {
    const f = e.target.files[0]; e.target.value = ''
    if (!f) return
    try {
      const t = (await readQuestionFile(f)).trim()
      const n = parseQuestions(t).length
      if (!n) throw new Error(`“${f.name}” ichida matn topilmadi. Savollar rasm bo‘lsa, ularni yozib kiriting.`)
      setText((old) => (old.trim() ? old.trimEnd() + '\n' : '') + t)
      setMsg({ ok: true, text: `“${f.name}” faylidan ${n} ta savol qo‘shildi.` })
    } catch (err) { setMsg({ ok: false, text: err.message }) }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="max-w-2xl">
        <h1 className="text-4xl font-bold">Savollarni kiritish</h1>
        <p className="mt-2 text-muted text-lg">Har bir abzas bitta savol bo‘ladi. 5 ta abzas yozsangiz, 5 ta raqam chiqadi.</p>
      </div>
      <div className="grid gap-5 lg:grid-cols-2 items-start">
        <div className="card p-5 sm:p-6 flex flex-col gap-4">
          <label htmlFor="pick-text" className="font-bold text-lg">Savollar</label>
          <textarea id="pick-text" value={text} onChange={(e) => setText(e.target.value)} rows={13} className="w-full rounded-2xl border border-line bg-white p-4 text-[16px] leading-relaxed outline-none focus:border-indigo"
            placeholder={'Which planet do people call the Red Planet? Javob: Mars\nWhat is the plural of “mouse”? Javob: Mice'} />
          <div className="flex flex-wrap items-center gap-3">
            <button className="btn-ghost" onClick={() => file.current.click()}><Icon name="plus" />Fayl yuklash</button>
            <input ref={file} type="file" accept=".docx,.txt" onChange={upload} className="hidden" aria-label="Savollar fayli" />
            <span className="text-sm text-muted">Word (.docx) yoki .txt. Fayl qurilmangizdan chiqmaydi.</span>
          </div>
          {msg && <p role={msg.ok ? 'status' : 'alert'} className={`rounded-2xl px-4 py-3 font-semibold ${msg.ok ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{msg.text}</p>}
          <p className="text-[15px] text-muted">Javob shart emas. Qo‘shmoqchi bo‘lsangiz, savoldan keyin “Javob: …” deb yozing. “A) …” bilan boshlangan qatorlar tepadagi savolning varianti bo‘ladi.</p>
        </div>
        <section aria-label="Savollar ro‘yxati" className="card p-5 sm:p-6 flex flex-col gap-4">
          <h2 className="font-bold text-lg" aria-live="polite">{list.length ? `${list.length} ta savol topildi` : 'Savollar shu yerda ko‘rinadi'}</h2>
          {list.length > 0 && (
            <ul className="divide-y divide-line max-h-[440px] overflow-y-auto">
              {list.map((c, i) => (
                <li key={i} className="py-3 pr-2 break-words">
                  <p className="whitespace-pre-line">{c.q}</p>
                  {c.a && <p className="text-sm text-green-800 font-semibold mt-0.5">Javob: {c.a}</p>}
                </li>
              ))}
            </ul>
          )}
          <p className="text-[15px] text-muted">Savollar raqamlarga tasodifiy tarqatiladi: qaysi raqamda nima borligini siz ham bilmaysiz.</p>
        </section>
      </div>
      {tooMany && <p role="alert" className="rounded-2xl px-4 py-3 font-semibold bg-red-100 text-red-800">Bir o‘yinda ko‘pi bilan {MAX_QUESTIONS} ta savol bo‘ladi, hozir {list.length} ta. Ortiqchasini o‘chiring.</p>}
      <div className="flex flex-wrap gap-3">
        <button className="btn-indigo" disabled={!list.length || tooMany} onClick={() => onStart(text)}>O‘yinni boshlash</button>
        <button className="btn-ghost" onClick={onCancel}>Bekor qilish</button>
        {game.text !== SAMPLE && <button className="btn-ghost" onClick={() => onStart(SAMPLE)}>Namuna o‘yinini ochish</button>}
      </div>
    </div>
  )
}
